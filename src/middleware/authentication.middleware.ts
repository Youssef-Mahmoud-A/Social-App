import { NextFunction, Request, request, Response } from "express"
import { RoleEnum, TokenTypeEnum } from "../common/enum/index.js"
import { BadRequestException, ForbiddenException, UnauthorizedException } from "../common/exception/domain.exception.js"
import { tokenService } from "../common/service/token.service.js"



export const bearerAuth = async ({ req, tokenType = TokenTypeEnum.ACCESS }: { req: Request, tokenType?: TokenTypeEnum }) => {
    const [key, credential] = (req.headers['authorization']?.split(" ") || []) as [string, string]
    const { user, payload } = await tokenService.decodeToken({ authorization: credential, tokenType })
    req.user = user;
    req.payload = payload;
}

export const authentication = (tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const { authorization } = req.headers
        if (!authorization) {
            throw new UnauthorizedException("Unauthorized Account")
        }
        const [key, credential] = (authorization.split(" ") || []) as [string, string]
        switch (key) {
            case "Bearer":
                await bearerAuth({ req, tokenType })
                break;
            // case "Basic":
            //     const decoded = Buffer.from(credential, 'base64').toString()
            //     const separator = decoded.indexOf(":")
            //     const email = decoded.slice(0, separator)
            //     const password = decoded.slice(separator + 1)
            //     req.user = await tokenService.basicAuth({ email, password })
            //     break;
            default:
                throw new BadRequestException("Invalid authentication approach")
        }
        // const { user, payload } = await tokenService.decodeToken({ authorization, tokenType })
        // req.user = user
        // req.payload = payload
        next()
    }
}

export const authorization = ({ accessRole }: { accessRole: RoleEnum }) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (req.user.role < accessRole) {
            throw new ForbiddenException("Forbidden Account")
        }
        next()
    }
}