// import jwt from 'jsonwebtoken'
// import {
//     ACCESS_ADMIN_TOKEN_SIGNATURE, ACCESS_TOKEN_EXPIRES_IN, ACCESS_USER_TOKEN_SIGNATURE, REFRESH_ADMIN_TOKEN_SIGNATURE,
//     REFRESH_TOKEN_EXPIRES_IN, REFRESH_USER_TOKEN_SIGNATURE
// } from '../../config.js';
// import { BadRequestException, NotFoundException, UnauthorizedException } from '../exception';
// import { UserRepository } from '../repository';
// import { RoleEnum, TokenTypeEnum } from '../enum/index';
// import { randomUUID } from 'node:crypto'
// import { cacheService } from '../service'
// import { ITokenPayload } from '../interface/token.interface';
// import { HUser } from '../../DB/Model/user.model.js';
// import mongoose from 'mongoose';


// const userRepository = new UserRepository()

// export const userBaseKey = ({ userId }: { userId: string }) => {
//     return `User::${userId.toString()}`
// }

// export const userBaseRevokeTokenKey = ({ userId }: { userId: string }) => {
//     return `${userBaseKey({ userId })}::Revoke_Token`
// }

// export const userRevokeTokenKey = ({ userId, jti }: { userId: string, jti: string }) => {
//     return `${userBaseRevokeTokenKey({ userId })}::${jti}`
// }

// export const createToken = async ({
//     payload = {},
//     options = {},
//     secret = ACCESS_USER_TOKEN_SIGNATURE
// } = {}) => {
//     return jwt.sign(payload, secret, options)
// }


// export const verifyToken = async ({
//     token = "",
//     secret = ACCESS_USER_TOKEN_SIGNATURE
// } = {}): Promise<ITokenPayload> => {
//     return jwt.verify(token, secret) as unknown as ITokenPayload
// }

// const getTokenSignatures = async ({ role = RoleEnum.USER } = {}) => {
//     let signatures;

//     switch (role) {
//         case RoleEnum.ADMIN:
//             signatures = { accessSignature: ACCESS_ADMIN_TOKEN_SIGNATURE, refreshSignature: REFRESH_ADMIN_TOKEN_SIGNATURE }
//             break;

//         default:
//             signatures = { accessSignature: ACCESS_USER_TOKEN_SIGNATURE, refreshSignature: REFRESH_USER_TOKEN_SIGNATURE }
//             break;
//     }
//     return signatures
// }

// const getSignature = async ({ tokenType = TokenTypeEnum.ACCESS, role = RoleEnum.USER } = {}) => {
//     const signatures = await getTokenSignatures({ role })
//     return tokenType == TokenTypeEnum.ACCESS ? signatures.accessSignature : signatures.refreshSignature
// }


// export const decodeToken = async ({
//     authorization = "",
//     tokenType = TokenTypeEnum.ACCESS

// } = {}) => {

//     const decoded = jwt.decode(authorization) as ITokenPayload | null;
//     if (!decoded?.aud?.length) {
//         throw new BadRequestException("Missing token payload")
//     }


//     const payload = await verifyToken({
//         token: authorization,
//         secret: await getSignature({ tokenType, role: decoded.aud[0] })
//     })

//     if (!payload?.sub) {
//         throw new BadRequestException("Missing token payload")
//     }

//     if (await cacheService.exist({ key: userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }) })) {
//         throw new UnauthorizedException("Expired login credentials")
//     }
//     const user = await userRepository.findById({
//         id: new mongoose.Types.ObjectId(payload.sub)

//     })

//     if (!user) {
//         throw new NotFoundException("Invalid user")
//     }
//     if ((user.changeCredentialsTime?.getTime() ?? 0) > payload.iat * 1000) {
//         throw new UnauthorizedException("Invalid login credentials")
//     }

//     return { user, payload }
// }

// export const createLoginCredentials = async ({
//     user,
//     options = {}
// }: {
//     user: HUser; options?: jwt.SignOptions
// }) => {
//     const { accessSignature, refreshSignature } = await getTokenSignatures({ role: user.role })
//     const jwtid = randomUUID()
//     const access_token = await createToken({
//         payload: { sub: user._id },
//         secret: accessSignature,
//         options: {
//             ...options,
//             audience: [user.role],
//             expiresIn: ACCESS_TOKEN_EXPIRES_IN,
//             jwtid
//         }
//     })

//     const refresh_token = await createToken({
//         payload: { sub: user._id },
//         secret: refreshSignature,
//         options: {
//             ...options,
//             audience: [user.role],
//             expiresIn: REFRESH_TOKEN_EXPIRES_IN,
//             jwtid
//         }
//     })
//     return { access_token, refresh_token }
// }

// export const createRevokeToken = async ({ payload }: { payload: ITokenPayload }) => {
//     const consumedTime = (Math.ceil((Date.now() / 1000) - payload.iat))
//     const refreshExpiresIn = payload.iat + REFRESH_TOKEN_EXPIRES_IN
//     const ttl = refreshExpiresIn - consumedTime
//     await cacheService.set({ key: userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }), value: payload.jti, ttl })
//     return
// }