import z from "zod"
import { LanguageEnum, PrivacyEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils"

export const createPost = (lang: LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: z.coerce.string().pipe(z.stringbool()).default(true),
            content: z.string().min(5).max(5000).optional(),
            privacy: generalValidationFields.privacy(lang).default(PrivacyEnum.PUBLIC)
        }),
        files: z.array(generalValidationFields.file(lang)).optional()
    }).superRefine((data, ctx) => {
        if (!data.body?.content?.length && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ['content'],
                message: "content is required"
            })
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)]
        }

    })
}

export const getPost = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang),
        })
    })
}

export const deletePost = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang),
        })
    })
}
