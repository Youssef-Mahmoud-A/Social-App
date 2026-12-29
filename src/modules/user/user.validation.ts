import z from "zod"
import { LanguageEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils"

export const sendFriendRequest = (lang: LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            receiverId: generalValidationFields.id(lang),
            note: z.string().optional(),
        })
    })

}

export const acceptFriendRequest = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            friendRequestId: generalValidationFields.id(lang)
        })
    })
}

export const removeFriend = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            friendId: generalValidationFields.id(lang)
        })
    })
}

export const block = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            blockId: generalValidationFields.id(lang)
        })
    })
}