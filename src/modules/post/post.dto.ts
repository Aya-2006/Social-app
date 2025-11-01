import { likePost } from "./post.validation";
import { z } from "zod"

export type LikePostQueryInputsDTO = z.infer<typeof likePost.query>