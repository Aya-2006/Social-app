"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const user_model_1 = require("../models/user.model");
const connectDB = async () => {
    try {
        const result = await (0, mongoose_1.connect)(process.env.DB_URI, {
            serverSelectionTimeoutMS: 30000,
        });
        user_model_1.UserModel.syncIndexes();
        console.log(result.models);
        console.log("DB Connected Successfully");
    }
    catch (error) {
        console.error("DB Connection Failed: ", error);
    }
};
exports.default = connectDB;
