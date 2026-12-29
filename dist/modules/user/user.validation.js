"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.block = exports.removeFriend = exports.acceptFriendRequest = exports.sendFriendRequest = void 0;
const zod_1 = __importDefault(require("zod"));
const utils_1 = require("../../common/utils");
const sendFriendRequest = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.strictObject({
            receiverId: utils_1.generalValidationFields.id(lang),
            note: zod_1.default.string().optional(),
        })
    });
};
exports.sendFriendRequest = sendFriendRequest;
const acceptFriendRequest = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.strictObject({
            friendRequestId: utils_1.generalValidationFields.id(lang)
        })
    });
};
exports.acceptFriendRequest = acceptFriendRequest;
const removeFriend = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.strictObject({
            friendId: utils_1.generalValidationFields.id(lang)
        })
    });
};
exports.removeFriend = removeFriend;
const block = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.strictObject({
            blockId: utils_1.generalValidationFields.id(lang)
        })
    });
};
exports.block = block;
