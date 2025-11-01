"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = exports.LikeEnum = exports.AllowCommentEnum = exports.AvailabilityEnum = void 0;
const mongoose_1 = require("mongoose");
var AvailabilityEnum;
(function (AvailabilityEnum) {
    AvailabilityEnum["public"] = "public";
    AvailabilityEnum["friends"] = "friends";
    AvailabilityEnum["onlyMe"] = "only-me";
})(AvailabilityEnum || (exports.AvailabilityEnum = AvailabilityEnum = {}));
var AllowCommentEnum;
(function (AllowCommentEnum) {
    AllowCommentEnum["allow"] = "allow";
    AllowCommentEnum["deny"] = "deny";
})(AllowCommentEnum || (exports.AllowCommentEnum = AllowCommentEnum = {}));
var LikeEnum;
(function (LikeEnum) {
    LikeEnum["like"] = "like";
    LikeEnum["unlike"] = "unlike";
})(LikeEnum || (exports.LikeEnum = LikeEnum = {}));
const postSchema = new mongoose_1.Schema({
    content: {
        type: String,
        minlength: 2,
        maxlength: 500000,
        required: function () {
            return !this.attachments?.length;
        },
    },
    attachments: [{ type: String }],
    assetsFolderID: { type: String, required: true },
    availability: {
        type: String,
        enum: AvailabilityEnum,
        default: AvailabilityEnum.public,
    },
    allowComment: {
        type: String,
        enum: AllowCommentEnum,
        default: AllowCommentEnum.allow,
    },
    like: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "user" }],
    tags: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "user" }],
    createdBy: { type: mongoose_1.Schema.Types.ObjectId },
    freezedAt: Date,
    freezedBy: { type: mongoose_1.Schema.Types.ObjectId },
    restoreAt: Date,
    restoreBy: { type: mongoose_1.Schema.Types.ObjectId },
}, {
    timestamps: true,
});
postSchema.post("save", async function (doc, next) {
    next();
});
postSchema.pre(["findOneAndUpdate", "findOne"], function (next) {
    const query = this.getQuery();
    if (query.paranoid === false) {
        this.setQuery({ ...query });
    }
    else {
        this.setQuery({ ...query, freezedAt: { $exists: false } });
    }
    next();
});
exports.PostModel = mongoose_1.models.post || (0, mongoose_1.model)("Post", postSchema);
