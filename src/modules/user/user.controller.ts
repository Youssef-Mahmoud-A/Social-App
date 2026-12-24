import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware } from "../../middleware";
import { TokenTypeEnum } from "../../common/enum";
import { userService } from "./user.service";
import { getIssuer } from "../../common/utils";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import { IResponse, IUser } from "../../common/interface";
const router = Router({ caseSensitive: true, strict: true });

router.get("/", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        return { data: req.user }
    }
))

router.patch("/profile-image",
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<string>> => {
            const url = await userService.profileImage(req.body, req.user)
            return { data: url }
        }
    ))

// router.patch("/profile-image",
//     authentication(),
//     uploadMiddleware({
//         multerMiddleware: localFileUpload({}).single("attachment"),
//         validation: fileValidation.image,
//         customPath: "User"
//     }),
//     responseFormatter(
//         async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
//             const account = await userService.profileImage(req.file as Express.Multer.File, req.user)
//             return { data: account }
//         }
//     ))

router.patch("/profile-cover-image",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).array("attachments", 3),
        validation: fileValidation.image,
        customPath: "User"
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            const account = await userService.profileCoverImages(req.files as Express.Multer.File[], req.user)
            return { data: account }
        }
    ))

router.post("/rotate-token", authentication(TokenTypeEnum.REFRESH), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.rotateToken(req.payload, req.user, getIssuer(req))
        return data
    }
));

router.post("/logout", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.logout(req.payload, req.user, req.body)
        return data
    }));

export default router