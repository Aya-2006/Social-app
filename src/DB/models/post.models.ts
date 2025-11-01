import { HydratedDocument, model, models, Schema, Types } from "mongoose";

export enum AvailabilityEnum {
  public = "public",
  friends = "friends",
  onlyMe = "only-me",
}
export enum AllowCommentEnum {
  allow = "allow",
  deny = "deny",
}

export enum LikeEnum {
  like = "like",
  unlike = "unlike",
}

export interface IPost {
  content?: string;
  attachments?: string[];
  assetsFolderID: string;

  availability: AvailabilityEnum;
  allowComment: AllowCommentEnum;

  like?: Types.ObjectId[];
  unlike?: Types.ObjectId[];
  tags?: Types.ObjectId[];

  createdBy: Types.ObjectId;

  freezedAt?: Date;
  freezedBy?: Types.ObjectId;

  restoreAt?: Date;
  restoreBy?: Types.ObjectId;

  createdAt: Date;
  updatedAt?: Date;
}
const postSchema = new Schema<IPost>(
  {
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

    like: [{ type: Schema.Types.ObjectId, ref: "user" }],
    tags: [{ type: Schema.Types.ObjectId, ref: "user" }],

    createdBy: { type: Schema.Types.ObjectId },

    freezedAt: Date,
    freezedBy: { type: Schema.Types.ObjectId },

    restoreAt: Date,
    restoreBy: { type: Schema.Types.ObjectId },
  },
  {
    timestamps: true,
  }
);

postSchema.post("save", async function (doc, next) {
  // if (doc.tags?.length) {
  //     const userModel = new UserRepository(UserModel);
  //     const users = await userModel.find({ filter: { _id: { $in: doc.tags } } })

  //     for (const user of users) {
  //         emailEvent.emit("mention", {
  //             to: user.email,
  //             postId: doc._id,
  //             mentionedBy: user.firstName,
  //         })
  //     }

  // }

  next();
});

postSchema.pre(["findOneAndUpdate", "findOne"], function (next) {
  const query = this.getQuery();
  if (query.paranoid === false) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});
export const PostModel = models.post || model<IPost>("Post", postSchema);
export type HPostDocument = HydratedDocument<IPost>;
