"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const success_response_1 = require("../../utils/response/success.response");
const repository_1 = require("../../DB/repository");
const user_model_1 = require("../../DB/models/user.model");
const post_models_1 = require("../../DB/models/post.models");
const error_response_1 = require("../../utils/response/error.response");
const s3_config_1 = require("../../utils/multer/s3.config");
const uuid_1 = require("uuid");
const email_event_1 = require("../../utils/email/email.event");
class PostService {
    userModel = new repository_1.UserRepository(user_model_1.UserModel);
    postModel = new repository_1.PostRepository(post_models_1.PostModel);
    constructor() { }
    createPost = async (req, res) => {
        const taggedUsers = await this.userModel.find({ filter: { _id: { $in: req.body.tags } } });
        if (req.body.tags?.length &&
            taggedUsers.length !== req.body.tags.length) {
            throw new error_response_1.NotFoundException("some of the  mention users are  nor exist ");
        }
        let attachments = [];
        let assetsFolderID = (0, uuid_1.v4)();
        if (req.files?.length) {
            attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${req.user?._id}/post/${assetsFolderID}`,
            });
        }
        const [post] = (await this.postModel.create({
            data: [
                {
                    ...req.body,
                    attachments,
                    assetsFolderID,
                    createdBy: req.user?._id,
                }
            ]
        })) || [];
        if (!post) {
            if (attachments.length) {
                await (0, s3_config_1.deleteFiles)({ urls: attachments });
            }
            throw new error_response_1.BadRequestException("Fail to create this post ");
        }
        email_event_1.emailEvent.emit("mention_by", { taggedUsers, user: req.user, postId: post._id });
        return (0, success_response_1.successResponse)({ res, statuscode: 201 });
    };
    likePost = async (req, res) => {
        const { postId } = req.params;
        const { action } = req.query;
        let update;
        if (action === post_models_1.LikeEnum.unlike) {
            update = { $pull: { like: req.user?._id } };
        }
        else {
            update = { $addToSet: { likes: req.user?._id } };
        }
        const post = await this.postModel.findOneAndUpdate({
            filter: { _id: postId },
            update,
        });
        if (!post) {
            throw new error_response_1.NotFoundException("invalid postId or post not exists");
        }
        return (0, success_response_1.successResponse)({ res });
    };
}
exports.default = new PostService();
