import multer from 'multer';
import { randomUUID } from 'crypto'
import { resolve } from 'node:path';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { fileTypeFromBuffer, FileTypeResult } from 'file-type'
import { BadRequestException } from '../../exception';
import { Request } from 'express';
import { tmpdir } from "node:os"
import { StorageApproachEnum } from '../../enum';



export const fileValidation = {
    image: ['image/jpg', 'image/jpeg', 'image/png', 'image/gif'],
    files: ['application/pdf', 'application/json']
}

//Saving file to memory
export const localFileUpload = ({ maxFileSize = 5, storageApproach = StorageApproachEnum.MEMORY
}: {
    maxFileSize?: number, storageApproach?: StorageApproachEnum
}) => {
    const storage = storageApproach === StorageApproachEnum.MEMORY ? multer.memoryStorage() : multer.diskStorage({
        destination(req, file, callback) {
            callback(null, tmpdir())
        },
        filename(req, file, callback) {
            callback(null, randomUUID() + file.originalname)
        }
    })
    return multer({ storage, limits: { fileSize: maxFileSize * 1024 * 1024 } })
}

export const processFile = async ({ customPath = "general", file, validation
}: {
    customPath?: string, file: Express.Multer.File, validation: string[]
}) => {
    if (file.path) {
        file.buffer = await readFile(file.path)
    }
    const result = await fileTypeFromBuffer(file.buffer)
    if (!result || !validation.includes(result.mime)) {
        if (file.path) await unlink(file.path)
        throw new BadRequestException("Your file has an invalid format!")
    } else {
        if (file.path) {
            await unlink(file.path)
        }
        return file
    }
}

export const processFiles = async ({ customPath = "general", files, validation }: { customPath?: string, files: Express.Multer.File[], validation: string[] }) => {
    const assets = []
    for (const file of files) {
        const asset = await processFile({ customPath, file, validation })
        assets.push(asset)
    }
    return assets
}

export const processFields = async ({ customPath = "general", fields, validation }: { customPath?: string, fields: Record<string, Express.Multer.File[]>, validation: string[] }) => {
    const assets = []
    for (const field of Object.keys(fields)) {
        const files = await processFiles({ customPath, files: fields[field] as Express.Multer.File[], validation })
        assets.push({ field, files })
    }
    return assets
}

export const processMulterUpload = async ({ customPath = "general", validation = [], req
}: {
    customPath?: string, validation: string[], req: Request
}) => {
    if (req.file) {
        await processFile({ customPath, file: req.file, validation })
    } else if (Array.isArray(req.files)) {
        await processFiles({ customPath, files: req.files, validation })
    } else if (typeof req.files == "object" && Object.keys(req.files)?.length) {
        await processFields({ customPath, fields: req.files, validation })
    }
}


//Saving file to disk
// export const localFileUpload = ({ maxFileSize = 5, validation = [] } = {}) => {
//     const storage = multer.diskStorage({
//         destination: function (req, file, cb) {
//             cb(null, './assets')
//         }, filename: function (req, file, cb) {
//             console.log({ file });
//             cb(null, randomUUID() + file.originalname)
//         }
//     })
//     function fileFilter(req, file, cb) {
//         if (validation.includes(file.mimetype)) {
//             cb(null, true)
//         } else {
//             cb(new Error("Invalid file format to upload!!", { cause: { status: 400 } }), false)
//         }
//     }
//     return multer({ fileFilter, storage, limits: { fileSize: maxFileSize * 1024 * 1024 } })
// }

// export const processFile = ({ validation = [] }) => {
//     return async (req, res, next) => {
//         const filePath = resolve(`./${req.file.path}`)
//         const fileBuffer = await readFile(filePath)
//         const result = await fileTypeFromBuffer(fileBuffer)

//         if (!result || !validation.includes(result.mime)) {
//             await unlink(filePath)
//             next(new Error("Your file had an invalid format!", { cause: { status: 400 } }))
//         }
//         next()
//     }
// }