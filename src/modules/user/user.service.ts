import ur from "zod/v4/locales/ur.js"
import { logoutEnum } from "../../common/enum"
import { ConflictException } from "../../common/exception"
import { IUser } from "../../common/interface"
import { CacheService, cacheService, cloudService, CloudService, JwtPayloadType, tokenService, TokenService } from "../../common/service"
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config"
import { HUser } from "../../DB/Model"

export class UserService {

    private readonly tokenService: TokenService
    private readonly cacheService: CacheService
    private readonly cloudService: CloudService
    constructor() {
        this.tokenService = tokenService
        this.cacheService = cacheService
        this.cloudService = cloudService
    }
    async profileImage({ ContentType, OriginalName }: { ContentType: string, OriginalName: string }, user: HUser): Promise<string> {
        const oldImage = user.image
        const { Key, url } = await this.cloudService.createPreSignedUploadAssetLink({
            OriginalName,
            ContentType,
            path: `User/${user._id.toString()}/profile`
        })
        // user.image = Key as string
        // await user.save();
        return url
    }
    // async profileImage(file: Express.Multer.File, user: HUser): Promise<IUser> {
    //     const oldImage = user.image
    //     const { Key } = await this.cloudService.uploadLargeAsset({
    //         file,
    //         path: `User/${user._id.toString()}/profile`
    //     })
    //     user.image = Key as string
    //     await user.save();
    //     if (oldImage?.length) {
    //         await this.cloudService.deleteAsset({ Key: oldImage })
    //     }
    //     await this.cloudService.deleteFolderByPrefix({ Prefix: `User/${user._id.toHexString}` })
    //     return user.toJSON()
    // }

    async profileCoverImages(files: Express.Multer.File[], user: HUser): Promise<IUser> {
        const oldCover = user.coverImage || []
        user.coverImage = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/profile/cover`
        })
        await user.save();
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover })
        }
        return user.toJSON()
    }

    async rotateToken(payload: JwtPayloadType, user: HUser, issuer: string) {
        const accessExpiresIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000
        const currentTime = Date.now() + (5 * 60000)
        if (currentTime < accessExpiresIn) {
            throw new ConflictException("Can't create new login credentials before access token expires")
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer })
        await this.tokenService.createRevokeToken({ payload })
        return data
    }

    async logout(payload: JwtPayloadType, user: HUser, { action = logoutEnum.DEVICE }: { action: logoutEnum }) {
        switch (action) {
            case logoutEnum.ALL:
                user.changeCredentialsTime = new Date()
                await user.save()
                await this.cacheService.del({
                    key: await this.cacheService.keys({
                        prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub })
                    })
                })
                break;
            default:
                await this.tokenService.createRevokeToken({ payload });
                break;
        }
    }
}

export const userService = new UserService()