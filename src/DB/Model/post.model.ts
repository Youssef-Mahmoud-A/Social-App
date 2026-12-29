import mongoose, { HydratedDocument } from "mongoose";
import { PrivacyEnum, ReactionEnum } from "../../common/enum/index.js";
import { IPost, IReaction } from "../../common/interface/post.interface.js";
import { number } from "zod";



const reactionSchema = new mongoose.Schema<IReaction>({

    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    reaction: { type: Number, enum: ReactionEnum, default: ReactionEnum.LIKE }

}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})

const postSchema = new mongoose.Schema<IPost>({

    folderId: { type: Number, required: true },
    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    privacy: { type: Number, enum: PrivacyEnum, default: PrivacyEnum.PUBLIC },
    content: {
        type: String,
        required: function (this) { return !this.attachments?.length }
    },
    attachments: [String],
    allowShare: Boolean,
    sharedBy: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    mentions: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    reactions: [reactionSchema]

}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})

// PostSchema.virtual("Postname").set(function (value) {
//     const [firstName, lastName] = value?.split(" ") || [];
//     this.set({ firstName, lastName });
// }).get(function () {
//     return `${this.firstName} ${this.lastName}`
// })

// PostSchema.pre('save', async function () {

//     if (this.isModified("password")) {
//         this.password = await hash(this.password)
//     }
//     if (this.isModified("phone")) {
//         this.phone = await encryption(this.phone as string)
//     }
// })

// PostSchema.pre(["findOne", "find", "countDocuments"], function () {
//     const query = this.getFilter();
//     if (query.paranoid != false)
//         this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } })

// })

// PostSchema.pre(["updateOne", "updateMany", "findOneAndUpdate"], function () {
//     const query = this.getFilter();
//     const update = this.getUpdate() as HPost
//     if (update.status == AccountStatusEnum.ACTIVE) {
//         this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVED } })
//     } else if (update.status == AccountStatusEnum.ARCHIVED) {
//         this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } })
//     }
//     if (!update.status && query.paranoid != false) {
//         this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } })
//     }

//     this.setUpdate({
//         ...this.getUpdate(),
//         ...(update.status ? { changeStatusAt: new Date() } : {})
//     })
// })

// PostSchema.pre(["deleteOne", "deleteMany", "findOneAndDelete"], function () {
//     const query = this.getFilter();

//     if (!query.force) {
//         this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVED } })
//     }
// })


export const PostModel = mongoose.models.Post || mongoose.model<IPost>("Post", postSchema)
export type HPost = HydratedDocument<IPost>