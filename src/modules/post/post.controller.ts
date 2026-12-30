import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { postService } from './post.service'
import * as validators from './post.validation'
import { IPost, IResponse } from "../../common/interface";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
const router = Router({ caseSensitive: true, strict: true });




router.post("/",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).array("attachments", 3),
        validation: fileValidation.image,
        isRequired: false
    }),
    validation(validators.createPost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const post = await postService.create(req.validate.body, req.user, req.files as Express.Multer.File[])
            return { data: post }
        }
    ))

router.patch("/:postId",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).array("attachments", 3),
        validation: fileValidation.image,
        isRequired: false
    }),
    validation(validators.updatePost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const post = await postService.updatePost(req.validate.body, req.validate.params, req.user, req.files as Express.Multer.File[])
            return { data: post }
        }
    ))

router.get("/",
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost[]>> => {
            const posts = await postService.getPosts(req.user)
            return { data: posts }
        }
    ))

router.get("/:postId",
    authentication(),
    validation(validators.getPost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const post = await postService.getPost(req.validate.params, req.user)
            return { data: post }
        }
    ))

router.delete("/:postId",
    authentication(),
    validation(validators.deletePost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<void> => {
            await postService.deletePost(req.validate.params, req.user)
        }
    ))
export default router