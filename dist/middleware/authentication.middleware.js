"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorization = exports.authentication = exports.bearerAuth = void 0;
const index_js_1 = require("../common/enum/index.js");
const domain_exception_js_1 = require("../common/exception/domain.exception.js");
const token_service_js_1 = require("../common/service/token.service.js");
const bearerAuth = async ({ req, tokenType = index_js_1.TokenTypeEnum.ACCESS }) => {
    const [key, credential] = (req.headers['authorization']?.split(" ") || []);
    const { user, payload } = await token_service_js_1.tokenService.decodeToken({ authorization: credential, tokenType });
    req.user = user;
    req.payload = payload;
};
exports.bearerAuth = bearerAuth;
const authentication = (tokenType = index_js_1.TokenTypeEnum.ACCESS) => {
    return async (req, res, next) => {
        const { authorization } = req.headers;
        if (!authorization) {
            throw new domain_exception_js_1.UnauthorizedException("Unauthorized Account");
        }
        const [key, credential] = (authorization.split(" ") || []);
        switch (key) {
            case "Bearer":
                await (0, exports.bearerAuth)({ req, tokenType });
                break;
            case "Basic":
                const [email, password] = Buffer.from(credential, 'base64').toString()?.split(":");
                req.user = await token_service_js_1.tokenService.basicAuth({ email, password });
                break;
            default:
                throw new domain_exception_js_1.BadRequestException("Invalid authentication approach");
                break;
        }
        next();
    };
};
exports.authentication = authentication;
const authorization = ({ accessRole }) => {
    return async (req, res, next) => {
        if (req.user.role < accessRole) {
            throw new domain_exception_js_1.ForbiddenException("Forbidden Account");
        }
        next();
    };
};
exports.authorization = authorization;
