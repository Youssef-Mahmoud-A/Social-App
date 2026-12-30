import z from "zod";
import { createPost, deletePost, getPost } from "../post.validation";



export type createPostDto = z.infer<ReturnType<typeof createPost>>
export type getPostDto = z.infer<ReturnType<typeof getPost>>['params']
export type deletePostDto = z.infer<ReturnType<typeof deletePost>>['params']
