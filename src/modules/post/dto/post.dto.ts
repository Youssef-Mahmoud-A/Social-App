import z from "zod";
import { createPost, deletePost, getPost, updatePost } from "../post.validation";



export type createPostDto = z.infer<ReturnType<typeof createPost>>
export type updatePostDto = z.infer<ReturnType<typeof updatePost>>
export type getPostDto = z.infer<ReturnType<typeof getPost>>['params']
export type deletePostDto = z.infer<ReturnType<typeof deletePost>>['params']
