import { NextFunction, Request, Response } from "express";
import { LanguageEnum } from "../common/enum";
import { BadRequestException } from "../common/exception";
import { ZodType } from "zod";


/* 
export const login = (lang:LanguageEnum) => {
    return z.object({
        body: loginSchema(lang)
    })
}
*/


type ValidationSchemaType = (lang: LanguageEnum) => ZodType

export const validation = (schema: ValidationSchemaType) => {
    return (req: Request, res: Response, next: NextFunction): void => {

        const lang = Number(req.headers['accept-language'] ?? LanguageEnum.EN);

        const validationResult = schema(lang).safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
            file: req.file,
            files: req.files
        })
        if (!validationResult.success) {
            throw new BadRequestException("Validation Error", validationResult.error.issues);
        }
        req.validate = validationResult.data
        next()
    }
}