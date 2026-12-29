"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const index_js_1 = require("../../common/enum/index.js");
const reactionSchema = new mongoose_1.default.Schema({
    createdBy: { type: mongoose_1.default.Types.ObjectId, ref: "User", required: true },
    reaction: { type: Number, enum: index_js_1.ReactionEnum, default: index_js_1.ReactionEnum.LIKE }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
});
const postSchema = new mongoose_1.default.Schema({
    folderId: { type: Number, required: true },
    createdBy: { type: mongoose_1.default.Types.ObjectId, ref: "User", required: true },
    privacy: { type: Number, enum: index_js_1.PrivacyEnum, default: index_js_1.PrivacyEnum.PUBLIC },
    content: {
        type: String,
        required: function () { return !this.attachments?.length; }
    },
    attachments: [String],
    allowShare: Boolean,
    sharedBy: [{ type: mongoose_1.default.Types.ObjectId, ref: "User" }],
    mentions: [{ type: mongoose_1.default.Types.ObjectId, ref: "User" }],
    reactions: [reactionSchema]
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
});
exports.PostModel = mongoose_1.default.models.Post || mongoose_1.default.model("Post", postSchema);
