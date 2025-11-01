"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailEvent = void 0;
const node_events_1 = require("node:events");
const send_email_1 = require("./send.email");
const verify_template_email_1 = require("./verify.template.email");
const mention_template_email_1 = require("./mention.template.email");
exports.emailEvent = new node_events_1.EventEmitter();
exports.emailEvent.on("confirmEmail", async (data) => {
    try {
        data.subject = "Confirm-Email";
        console.log("DEBUG emailEvent data:", data);
        data.html = (0, verify_template_email_1.verifyEmail)({ otp: data.otp, title: "Email confirmation" });
        await (0, send_email_1.sendEmail)(data);
    }
    catch (error) {
        console.log(`fail to send email`, error);
    }
});
exports.emailEvent.on("resetPassword", async (data) => {
    try {
        data.subject = "Reset-Account-Password";
        console.log("DEBUG emailEvent data:", data);
        data.html = (0, verify_template_email_1.verifyEmail)({ otp: data.otp, title: "Reset Code" });
        await (0, send_email_1.sendEmail)(data);
    }
    catch (error) {
        console.log(`fail to send email`, error);
    }
});
exports.emailEvent.on("mention_by", async (data) => {
    try {
        await (0, send_email_1.sendEmail)({
            subject: "You were mentioned in a post!",
            html: (0, mention_template_email_1.mentionEmail)({
                mentionedBy: data.user.username,
                postLink: `${process.env.APP_URL}/posts/${data.postId}`,
                title: "New Mention Alert",
            }),
            to: data.taggedUsers.map((tag) => {
                return tag.email;
            }),
        });
    }
    catch (error) {
        console.log(`fail to send email`, error);
    }
});
exports.emailEvent.on("loginVerification", async ({ data }) => {
    try {
        await (0, send_email_1.sendEmail)({
            subject: " 2  Step Verification",
            to: data.email,
            html: (0, verify_template_email_1.verifyEmail)({
                otp: data.otp,
                title: "2 step verification",
            }),
        });
    }
    catch (error) {
        console.log(`fail to send email`, error);
    }
});
