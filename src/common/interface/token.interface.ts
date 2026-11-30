import { RoleEnum } from "../enum";


export interface ITokenPayload {
    sub: string;
    aud:RoleEnum[];
    iat: number;
    exp: number;
    jti: string;

    tokenType?: 'access' | 'refresh';
}