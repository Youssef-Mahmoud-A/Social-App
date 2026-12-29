"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const user_enum_js_1 = require("../../common/enum/user.enum.js");
const friendRequestSchema = new mongoose_1.default.Schema({
    note: { type: String, minlength: 5, maxLength: 2500 },
    senderId: { type: mongoose_1.default.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose_1.default.Types.ObjectId, ref: "User", required: true },
    status: { type: Number, default: user_enum_js_1.FriendRequestEnum.PENDING, enum: user_enum_js_1.FriendRequestEnum }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
});
exports.friendRequestModel = mongoose_1.default.models.friendRequest || mongoose_1.default.model("friendRequest", friendRequestSchema);
