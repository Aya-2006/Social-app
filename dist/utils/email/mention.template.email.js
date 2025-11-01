"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mentionEmail = void 0;
const mentionEmail = ({ mentionedBy, postLink, title, }) => {
    return `<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css">
</head>
<style type="text/css">
body { background-color: #88BDBF; margin: 0px; }
</style>
<body style="margin:0px;"> 
<table border="0" width="50%" style="margin:auto;padding:30px;background-color:#F3F3F3;border:1px solid #630E2B;">
    <tr>
        <td>
            <table border="0" width="100%">
                <tr>
                    <td>
                        <h1>
                            <img width="100px" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png"/>
                        </h1>
                    </td>
                    <td>
                        <p style="text-align: right;">
                            <a href="${process.env.APP_URL}" target="_blank" style="text-decoration: none;">View In Website</a>
                        </p>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
    <tr>
        <td>
            <table border="0" cellpadding="0" cellspacing="0" style="text-align:center;width:100%;background-color:#fff;">
                <tr>
                    <td style="background-color:#630E2B;height:100px;font-size:50px;color:#fff;">
                        <img width="50px" height="50px" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703716/Screenshot_1100_yne3vo.png">
                    </td>
                </tr>
                <tr>
                    <td>
                        <h1 style="padding-top:25px;color:#630E2B">${title}</h1>
                    </td>
                </tr>
                <tr>
                    <td>
                        <p style="padding:0px 60px; color:#000;">
                            You’ve been <b>mentioned</b> in a post by <b>${mentionedBy}</b>.
                        </p>
                        <p style="margin:20px 0;">
                            <a href="${postLink}" target="_blank" 
                                style="background-color:#630E2B;color:#fff;padding:10px 20px;border-radius:4px;text-decoration:none;">
                                View Post
                            </a>
                        </p>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
    <tr>
        <td>
            <table border="0" width="100%" style="border-radius: 5px;text-align: center;">
                <tr>
                    <td>
                        <h3 style="margin-top:10px; color:#000">Stay in touch</h3>
                    </td>
                </tr>
                <tr>
                    <td>
                        <div style="margin-top:20px;">
                            <a href="${process.env.FACEBOOK_LIKE}" style="text-decoration: none;">
                                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" width="50px" height="50px">
                            </a>
                            <a href="${process.env.INSTAGRAM_LINK}" style="text-decoration: none;">
                                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" width="50px" height="50px">
                            </a>
                            <a href="${process.env.TWITTER_LINK}" style="text-decoration: none;">
                                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" width="50px" height="50px">
                            </a>
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>`;
};
exports.mentionEmail = mentionEmail;
