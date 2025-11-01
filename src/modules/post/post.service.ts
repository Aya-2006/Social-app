import type { Request, Response } from "express"
import { successResponse } from "../../utils/response/success.response"
import { PostRepository, UserRepository } from "../../DB/repository"
import { UserModel } from "../../DB/models/user.model"
import { HPostDocument, LikeEnum, PostModel } from "../../DB/models/post.models";
import { BadRequestException, NotFoundException } from "../../utils/response/error.response";
import { deleteFiles, uploadFiles } from "../../utils/multer/s3.config";
import { v4 as uuid } from "uuid";
import { LikePostQueryInputsDTO } from "./post.dto";
import { UpdateQuery } from "mongoose";
import { emailEvent } from "../../utils/email/email.event";

class PostService {
    private userModel = new UserRepository(UserModel);
    private postModel = new PostRepository(PostModel);
    constructor() { }


    createPost = async (req: Request, res: Response): Promise<Response> => {

        //tack taggedUsers to send email
        const taggedUsers = await this.userModel.find({ filter: { _id: { $in: req.body.tags } } })
        if (
            req.body.tags?.length &&
            taggedUsers.length !== req.body.tags.length
        ) {
            throw new NotFoundException("some of the  mention users are  nor exist ")
        }

        let attachments: string[] = [];
        let assetsFolderID: string = uuid();
        if (req.files?.length) {
            attachments = await uploadFiles({
                files: req.files as Express.Multer.File[],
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
        })) || []
        if (!post) {
            if (attachments.length) {
                await deleteFiles({ urls: attachments })
            }
            throw new BadRequestException("Fail to create this post ")
        }
        //send email to tags user
        emailEvent.emit("mention_by", { taggedUsers, user: req.user, postId: post._id })
        return successResponse({ res, statuscode: 201 })

    }

    likePost = async (req: Request, res: Response): Promise<Response> => {

        const { postId } = req.params as { postId: string };
        const { action } = req.query as LikePostQueryInputsDTO;

        let update: UpdateQuery<HPostDocument>;

        if (action === LikeEnum.unlike) {
            update = { $pull: { like: req.user?._id } };

        }
        else {
            update = { $addToSet: { likes: req.user?._id } }
        }



        const post = await this.postModel.findOneAndUpdate({
            filter: { _id: postId },
            update,
        });
        if (!post) {
            throw new NotFoundException("invalid postId or post not exists")
        }




        return successResponse({ res })
    }
}
export default new PostService()