"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.likePost = exports.createPost = void 0;
const zod_1 = require("zod");
const post_models_1 = require("../../DB/models/post.models");
const middleware_validation_1 = require("../../middleware/middleware.validation");
const cloud_multer_1 = require("../../utils/multer/cloud.multer");
exports.createPost = {
    body: zod_1.z
        .strictObject({
        content: zod_1.z.string().min(2).max(50000).optional(),
        attachments: zod_1.z
            .array(middleware_validation_1.generalFields.file(cloud_multer_1.fileValidation.image))
            .max(2)
            .optional(),
        availability: zod_1.z.enum(post_models_1.AvailabilityEnum).default(post_models_1.AvailabilityEnum.public),
        allowComment: zod_1.z.enum(post_models_1.AllowCommentEnum).default(post_models_1.AllowCommentEnum.allow),
        tags: zod_1.z.array(middleware_validation_1.generalFields.id).max(10).optional(),
    })
        .superRefine((data, ctx) => {
        if (!data.attachments?.length && !data.content) {
            ctx.addIssue({
                code: "custom",
                path: ["content"],
                message: "sorry we cannot make post without content and attachments",
            });
        }
        if (data.tags?.length &&
            data.tags.length !== [...new Set(data.tags)].length) {
            ctx.addIssue({
                code: "custom",
                path: ["tags"],
                message: "Duplicated tagged users",
            });
        }
    }),
};
exports.likePost = {
    params: zod_1.z.strictObject({
        postId: middleware_validation_1.generalFields.id,
    }),
    query: zod_1.z.strictObject({
        action: zod_1.z.enum(post_models_1.LikeEnum).default(post_models_1.LikeEnum.like),
    }),
};
