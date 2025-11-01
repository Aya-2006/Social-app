import { Request, Response } from "express";
import {
  IConfirmEmailBodyInputsDTO,
  IGmailBodyInputsDTO,
  ILoginBodyInputsDTO,
  IResetForgotCodeBodyInputsDTO,
  ISendForgotCodeBodyInputsDTO,
  ISignupBodyInputsDTO,
  IVerifyForgotCodeBodyInputsDTO,
} from "./auth.dto";
import { ProviderEnum, UserModel } from "../../DB/models/user.model";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../utils/response/error.response";
import { generateOtp } from "../../utils/generateOtp";
import { UserRepository } from "../../DB/repository";
import { compareHash, generateHash } from "../../utils/security/hash.security";
import { emailEvent } from "../../utils/email/email.event";
import { createLoginCredentials } from "../../utils/security/token.security";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { ILoginResponse } from "./auth.entities";
import { successResponse } from "../../utils/response/success.response";

class AuthenticationService {
  private userModel = new UserRepository(UserModel);
  constructor() {}

  private async verifyGmailAccount(idToken: string): Promise<TokenPayload> {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.WEB_CLIENT_ID?.split(",") || [],
    });
    const payload = ticket.getPayload();
    if (!payload?.email_verified) {
      throw new BadRequestException("Fail to verify this google account");
    }
    return payload;
  }

  signupWithGmail = async (req: Request, res: Response): Promise<Response> => {
    const { idToken }: IGmailBodyInputsDTO = req.body;
    const { email, family_name, given_name, picture }: TokenPayload =
      await this.verifyGmailAccount(idToken);

    const user = await this.userModel.findOne({
      filter: {
        email,
      },
    });

    if (user) {
      if (user.provider === ProviderEnum.GOOGLE) {
        return await this.loginWithGmail(req, res);
      }

      throw new ConflictException(
        `Email exist with another provider ${user.provider}`
      );
    }

    const [newUser] =
      (await this.userModel.create({
        data: [
          {
            email: email as string,
            firstName: given_name as string,
            lastName: family_name as string,
            ProfileImage: picture as string,
            confirmedAt: new Date(),
            provider: ProviderEnum.GOOGLE,
          },
        ],
      })) || [];

    if (!newUser) {
      throw new BadRequestException(
        "fail to signup with gmail please try again later"
      );
    }

    const credentials = await createLoginCredentials(newUser);
    return successResponse<ILoginResponse>({
      res,
      statuscode: 201,
      data: { credentials },
    });
  };

  loginWithGmail = async (req: Request, res: Response): Promise<Response> => {
    const { idToken }: IGmailBodyInputsDTO = req.body;
    const { email }: TokenPayload = await this.verifyGmailAccount(idToken);

    const user = await this.userModel.findOne({
      filter: {
        email,
        provider: ProviderEnum.GOOGLE,
      },
    });

    if (!user) {
      throw new NotFoundException(
        "Not register account or registered with another provider"
      );
    }

    const credentials = await createLoginCredentials(user);
    return successResponse<ILoginResponse>({ res, data: { credentials } });
  };

  signup = async (req: Request, res: Response): Promise<Response> => {
    let { username, email, password }: ISignupBodyInputsDTO = req.body;
    // console.log({ username, email, password });

    const checkUserExist = await this.userModel.findOne({
      filter: { email },
      select: "email",
      options: {
        lean: false,
      },
    });

    console.log(checkUserExist);

    if (checkUserExist) {
      throw new ConflictException(" Email Exist");
    }

    const otp = generateOtp();
    console.log("DEBUG otp:", otp, typeof otp);
    emailEvent.emit("confirmEmail", { to: email, otp });

    const user = await this.userModel.createUser({
      data: [
        {
          username,
          email,
          password,
          confirmEmailOtp: `${otp}`,
        },
      ],
      options: { validateBeforeSave: true },
    });

    return successResponse({
      res,
      statuscode: 201,
      message: "Signup successfully",
      data: { user },
    });
  };

  confirmEmail = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp }: IConfirmEmailBodyInputsDTO = req.body;

    const user = await this.userModel.findOne({
      filter: {
        email,
        confirmEmailOtp: { $exists: true },
        confirmedAt: { $exists: false },
      },
    });

    if (!user) {
      throw new NotFoundException("Invalid account or already verified");
    }

    if (!(await compareHash(otp, user.confirmEmailOtp as string))) {
      throw new ConflictException("Invalid  confirmation OTP ");
    }

    await this.userModel.updateOne({
      filter: { email },
      update: {
        confirmedAt: new Date(),
        $unset: { confirmEmailOtp: true },
      },
    });

    if (user.confirmEmailExpiry && user.confirmEmailExpiry < new Date()) {
      throw new BadRequestException("OTP has expired");
    }

    return successResponse({ res, message: "Email confirmed successfully" });
  };

  login = async (req: Request, res: Response): Promise<Response> => {
    let { email, password }: ILoginBodyInputsDTO = req.body;

    const user = await this.userModel.findOne({
      filter: { email },
    });
    if (!user) {
      throw new NotFoundException("Invalid email or password");
    }

    if (!user.confirmedAt) {
      throw new BadRequestException("pleas verify your account first");
    }

    if (!(await compareHash(password, user.password))) {
      throw new NotFoundException("Invalid email or password");
    }

    //2sv

    let otp = await generateOtp();
    await this.userModel.findOneAndUpdate({
      filter: { email },
      update: {
        // loginOtp: { $exists: true },
        loginOtp: otp,
        loginOtpExpiry: new Date(
          Date.now() + Number(process.env.LOGIN_OTP_EXPIRES_IN || 360000)
        ),
      },
    });

    emailEvent.emit("loginVerification", { to: email, otp });

    const credentials = await createLoginCredentials(user);

    return successResponse<ILoginResponse>({ res, data: { credentials } });
  };

  sendForgotCode = async (req: Request, res: Response): Promise<Response> => {
    const { email }: ISendForgotCodeBodyInputsDTO = req.body;

    const user = await this.userModel.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmedAt: { $exists: true },
      },
    });

    if (!user) {
      throw new BadRequestException(
        "invalid account due to one of the following reason"
      );
    }

    const otp = generateOtp();
    const result = await this.userModel.updateOne({
      filter: {
        email,
        confirmedAt: { $exists: true },
      },
      update: {
        resetPasswordOtp: await generateHash(String(otp)),
      },
    });
    if (!result.matchedCount) {
      throw new BadRequestException(
        "Fail to send  the reset code please try again later"
      );
    }

    emailEvent.emit("resetPassword", { to: email, otp });

    return successResponse({ res });
  };

  verifyForgotCode = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp }: IVerifyForgotCodeBodyInputsDTO = req.body;

    const user = await this.userModel.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        resetPasswordOtp: { $exists: true },
      },
    });

    if (!user) {
      throw new BadRequestException(
        "invalid account due to one of the following reasons"
      );
    }

    if (!(await compareHash(otp, user.resetPasswordOtp as string))) {
      throw new ConflictException("invalid otp");
    }

    return successResponse({ res });
  };

  resetForgotPassword = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const { email, otp, password }: IResetForgotCodeBodyInputsDTO = req.body;

    const user = await this.userModel.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        resetPasswordOtp: { $exists: true },
      },
    });

    if (!user) {
      throw new BadRequestException(
        "invalid account due to one of the following reasons "
      );
    }

    if (!(await compareHash(otp, user.resetPasswordOtp as string))) {
      throw new ConflictException("invalid otp");
    }

    const result = await this.userModel.updateOne({
      filter: { email },
      update: {
        password: await generateHash(password),
        changeCredentialsTime: new Date(),
        $unset: { resetPasswordOtp: 1 },
      },
    });

    if (!result.matchedCount) {
      throw new BadRequestException("Fail to reset account  password");
    }

    return successResponse({ res });
  };
}
export default new AuthenticationService();
