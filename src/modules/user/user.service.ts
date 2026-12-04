import { logoutEnum } from "../../common/enum"
import { ConflictException } from "../../common/exception"
import { UserRepository } from "../../common/repository"
import { CacheService, cacheService, JwtPayloadType, tokenService, TokenService } from "../../common/service"
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config"
import { HUser } from "../../DB/Model"

export class UserService {

    private readonly tokenService: TokenService
    private readonly cacheService: CacheService
    constructor() {
        this.tokenService = tokenService
        this.cacheService = cacheService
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