"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postRouter = exports.authRouter = exports.userRouter = void 0;
var user_1 = require("./user");
Object.defineProperty(exports, "userRouter", { enumerable: true, get: function () { return user_1.router; } });
var auth_1 = require("./auth");
Object.defineProperty(exports, "authRouter", { enumerable: true, get: function () { return auth_1.router; } });
var post_1 = require("./post");
Object.defineProperty(exports, "postRouter", { enumerable: true, get: function () { return post_1.router; } });
