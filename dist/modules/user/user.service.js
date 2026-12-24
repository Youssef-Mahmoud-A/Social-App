"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const enum_1 = require("../../common/enum");
const exception_1 = require("../../common/exception");
const service_1 = require("../../common/service");
const config_1 = require("../../config");
class UserService {
    tokenService;
    cacheService;
    cloudService;
    constructor() {
        this.tokenService = service_1.tokenService;
        this.cacheService = service_1.cacheService;
        this.cloudService = service_1.cloudService;
    }
    async profileImage({ ContentType, OriginalName }, user) {
        const oldImage = user.image;
        const { Key, url } = await this.cloudService.createPreSignedUploadAssetLink({
            OriginalName,
            ContentType,
            path: `User/${user._id.toString()}/profile`
        });
        return url;
    }
    async profileCoverImages(files, user) {
        const oldCover = user.coverImage || [];
        user.coverImage = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/profile/cover`
        });
        await user.save();
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover });
        }
        return user.toJSON();
    }
    async rotateToken(payload, user, issuer) {
        const accessExpiresIn = (payload.iat + config_1.ACCESS_TOKEN_EXPIRES_IN) * 1000;
        const currentTime = Date.now() + (5 * 60000);
        if (currentTime < accessExpiresIn) {
            throw new exception_1.ConflictException("Can't create new login credentials before access token expires");
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer });
        await this.tokenService.createRevokeToken({ payload });
        return data;
    }
    async logout(payload, user, { action = enum_1.logoutEnum.DEVICE }) {
        switch (action) {
            case enum_1.logoutEnum.ALL:
                user.changeCredentialsTime = new Date();
                await user.save();
                await this.cacheService.del({
                    key: await this.cacheService.keys({
                        prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub })
                    })
                });
                break;
            default:
                await this.tokenService.createRevokeToken({ payload });
                break;
        }
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
