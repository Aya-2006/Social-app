import { EventEmitter } from "node:events";
import Mail from "nodemailer/lib/mailer";
import { sendEmail } from "./send.email";
import { verifyEmail } from "./verify.template.email";
import { mentionEmail } from "./mention.template.email";
import { HUserDocument } from "../../DB/models/user.model";
import { Types } from "mongoose";

export const emailEvent = new EventEmitter();

interface IEmail extends Mail.Options {
  mentionedBy: string;
  otp: number;
  postId: string;
}

emailEvent.on("confirmEmail", async (data: IEmail) => {
  try {
    data.subject = "Confirm-Email";
    console.log("DEBUG emailEvent data:", data);
    data.html = verifyEmail({ otp: data.otp, title: "Email confirmation" });

    await sendEmail(data);
  } catch (error) {
    console.log(`fail to send email`, error);
  }
});

emailEvent.on("resetPassword", async (data: IEmail) => {
  try {
    data.subject = "Reset-Account-Password";
    console.log("DEBUG emailEvent data:", data);
    data.html = verifyEmail({ otp: data.otp, title: "Reset Code" });

    await sendEmail(data);
  } catch (error) {
    console.log(`fail to send email`, error);
  }
});

emailEvent.on(
  "mention_by",
  async (data: {
    taggedUsers: HUserDocument[];
    user: HUserDocument;
    postId: Types.ObjectId;
  }) => {
    try {
      await sendEmail({
        subject: "You were mentioned in a post!",
        html: mentionEmail({
          mentionedBy: data.user.username as string,
          postLink: `${process.env.APP_URL}/posts/${data.postId}`,
          title: "New Mention Alert",
        }),
        to: data.taggedUsers.map((tag) => {
          return tag.email;
        }),
      });
    } catch (error) {
      console.log(`fail to send email`, error);
    }
  }
);

emailEvent.on("loginVerification", async ({ data }) => {
  try {
    await sendEmail({
      subject: " 2  Step Verification",
      to: data.email,
      html: verifyEmail({
        otp: data.otp,
        title: "2 step verification",
      }),
    });
  } catch (error) {
    console.log(`fail to send email`, error);
  }
});
