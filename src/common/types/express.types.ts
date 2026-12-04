import { HUser } from "../../DB/Model";
import { JwtPayloadType } from "../service";

declare module "express-serve-static-core" {
    interface Request {
        validate: any,
        user: HUser,
        payload: JwtPayloadType
    }
}