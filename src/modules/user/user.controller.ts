import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { TokenTypeEnum } from "../../common/enum";
import { userService } from "./user.service";
import { getIssuer } from "../../common/utils";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import { IFriendRequest, IResponse, IUser } from "../../common/interface";
import * as validators from './user.validation'
import { acceptFriendRequestDto, blockDto, removeFriendDto } from "./dto/user.dto";
import { ILoginResponse } from "../authentication/entities/authentication.entities";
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
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse<ILoginResponse>> => {
        const data = await userService.rotateToken(req.payload, req.user, getIssuer(req))
        return { data }
    }
));

router.post("/logout", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.logout(req.payload, req.user, req.body)
        return data
    }));

router.post("/send-friend-request",
    authentication(),
    validation(validators.sendFriendRequest),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IFriendRequest>> => {
            const request = await userService.sendFriendRequest(req.body, req.user)
            return { data: request }
        }
    ))

router.patch("/accept-friend-request/:friendRequestId",
    authentication(),
    validation(validators.acceptFriendRequest),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IFriendRequest>> => {
            const request = await userService.acceptFriendRequest(req.params as acceptFriendRequestDto, req.user)
            return { data: request }
        }
    ))

router.patch("/cancel-friend-request/:friendRequestId",
    authentication(),
    validation(validators.acceptFriendRequest),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IFriendRequest>> => {
            const request = await userService.cancelFriendRequest(req.params as acceptFriendRequestDto, req.user)
            return { data: request }
        }
    ))

router.delete("/remove-friend/:friendId",
    authentication(),
    validation(validators.removeFriend),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<void> => {
            await userService.removeFriend(req.params as removeFriendDto, req.user)
        }
    ))

router.patch("/block/:blockId",
    authentication(),
    validation(validators.block),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<void> => {
            await userService.block(req.params as blockDto, req.user)
        }
    ))

export default router