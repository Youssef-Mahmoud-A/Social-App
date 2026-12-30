"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePost = exports.getPost = exports.updatePost = exports.createPost = void 0;
const zod_1 = __importDefault(require("zod"));
const enum_1 = require("../../common/enum");
const utils_1 = require("../../common/utils");
const createPost = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.strictObject({
            mentions: zod_1.default.array(utils_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: zod_1.default.coerce.string().pipe(zod_1.default.stringbool()).default(true),
            content: zod_1.default.string().min(5).max(5000).optional(),
            privacy: utils_1.generalValidationFields.privacy(lang).default(enum_1.PrivacyEnum.PUBLIC)
        }),
        files: zod_1.default.array(utils_1.generalValidationFields.file(lang)).optional()
    }).superRefine((data, ctx) => {
        if (!data.body?.content?.length && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ['content'],
                message: "content is required"
            });
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
    });
};
exports.createPost = createPost;
const updatePost = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.strictObject({
            mentions: zod_1.default.array(utils_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: zod_1.default.coerce.string().pipe(zod_1.default.stringbool()).optional(),
            content: zod_1.default.string().min(5).max(5000).optional(),
            privacy: utils_1.generalValidationFields.privacy(lang).optional()
        }), params: zod_1.default.strictObject({
            postId: utils_1.generalValidationFields.id(lang)
        }),
        files: zod_1.default.array(utils_1.generalValidationFields.file(lang)).optional()
    }).superRefine((data, ctx) => {
        if (!Object.keys(data.body).length && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ['body'],
                message: "nothing to update!"
            });
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
    });
};
exports.updatePost = updatePost;
const getPost = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.strictObject({
            postId: utils_1.generalValidationFields.id(lang),
        })
    });
};
exports.getPost = getPost;
const deletePost = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.strictObject({
            postId: utils_1.generalValidationFields.id(lang),
        })
    });
};
exports.deletePost = deletePost;
