import { NextFunction, Request, RequestHandler, Response } from "express";
import { BadRequestException } from "../common/exception";
import { processMulterUpload } from "../common/utils/multer";


export const uploadMiddleware = ({ isRequired = true, multerMiddleware, customPath = "general", validation
}: {
    multerMiddleware: RequestHandler, customPath?: string, validation: string[], isRequired?: boolean
}) => {
    return (req: Request, res: Response, next: NextFunction) => {
        multerMiddleware(req, res, async (error?: any) => {
            if (error) {
                next(new Error(error.message, { cause: { status: 400 } }))
                return;
            }
            try {
                const hasFiles = req.file || (req.files && Object.keys(req.files).length)
                if (isRequired && !hasFiles) {
                    next(new BadRequestException("File cannot be empty!!!"))
                    return;
                }
                await processMulterUpload({ customPath, validation, req })
                next()
            } catch (error: any) {
                next(new Error(error.message, { cause: { status: 400 } }))
            }
        })

    }
}
