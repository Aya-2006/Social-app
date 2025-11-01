"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyEmail = void 0;
const verifyEmail = ({ otp, title }) => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Email Verification</title>
</head>
<body style="margin:0; font-family: Arial, sans-serif; background-color:#f4f6f8; padding:20px;">
  <table width="100%" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="500" cellspacing="0" cellpadding="0" style="background:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1)">
          <!-- Header -->
          <tr>
            <td align="center" style="background:#468A9A; padding:20px;">
              <h2 style="color:#ffffff; margin:0;">${title}</h2>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:30px; text-align:center; color:#333;">
              <p style="font-size:16px; margin-bottom:20px;">
                Please use the following verification code to confirm your email:
              </p>
              <div style="font-size:24px; font-weight:bold; letter-spacing:3px; color:#468A9A; margin:20px 0;">
                ${otp}
              </div>
              <a href="{{VERIFY_URL}}" style="display:inline-block; padding:12px 24px; background:#468A9A; color:#fff; text-decoration:none; border-radius:6px; font-size:16px;">
                Verify Email
              </a>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="background:#f0f0f0; padding:15px; font-size:13px; color:#666;">
              Stay connected with us 💙
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>


`;
};
exports.verifyEmail = verifyEmail;
