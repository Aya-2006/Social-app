"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetForgotPassword = exports.verifyForgotPassword = exports.sendForgotPasswordCode = exports.confirmEmail = exports.signupWithGmail = exports.signup = exports.login = void 0;
const zod_1 = require("zod");
const middleware_validation_1 = require("../../middleware/middleware.validation");
exports.login = {
    body: zod_1.z.strictObject({
        email: middleware_validation_1.generalFields.email,
        password: middleware_validation_1.generalFields.password,
    }),
};
exports.signup = {
    body: exports.login.body
        .extend({
        username: middleware_validation_1.generalFields.username,
        confirmPassword: middleware_validation_1.generalFields.confirmPassword,
    })
        .superRefine((data, ctx) => {
        if (data.confirmPassword !== data.password) {
            ctx.addIssue({
                code: "custom",
                path: ["confirmPassword"],
                message: "password misMatch confirmPassword",
            });
        }
        if (data.username?.trim().split(/\s+/)?.length != 2) {
            ctx.addIssue({
                code: "custom",
                path: ["fullName"],
                message: "username must consist of 2 parts like ex:DONE DOE",
            });
        }
    }),
};
exports.signupWithGmail = {
    body: zod_1.z.strictObject({
        idToken: zod_1.z.string(),
    }),
};
exports.confirmEmail = {
    body: zod_1.z.object({
        email: middleware_validation_1.generalFields.email,
        otp: middleware_validation_1.generalFields.otp,
    }),
};
exports.sendForgotPasswordCode = {
    body: zod_1.z.object({
        email: middleware_validation_1.generalFields.email,
    }),
};
exports.verifyForgotPassword = {
    body: exports.sendForgotPasswordCode.body.extend({
        otp: middleware_validation_1.generalFields.otp,
    }),
};
exports.resetForgotPassword = {
    body: exports.sendForgotPasswordCode.body
        .extend({
        otp: middleware_validation_1.generalFields.otp,
        password: middleware_validation_1.generalFields.password,
        confirmPassword: middleware_validation_1.generalFields.confirmPassword,
    })
        .refine((data) => {
        return data.password === data.confirmPassword;
    }, {
        message: "password mismatch confirm-password",
        path: ["confirmPassword"],
    }),
};
