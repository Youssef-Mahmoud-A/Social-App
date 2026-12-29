import mongoose, { HydratedDocument } from "mongoose";
import { IFriendRequest } from "../../common/interface/friendRequest.interface.js";
import { FriendRequestEnum } from "../../common/enum/user.enum.js";

const friendRequestSchema = new mongoose.Schema<IFriendRequest>({
    note: { type: String, minlength: 5, maxLength: 2500 },
    senderId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    status: { type: Number, default: FriendRequestEnum.PENDING, enum: FriendRequestEnum }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})


export const friendRequestModel = mongoose.models.friendRequest || mongoose.model<IFriendRequest>("friendRequest", friendRequestSchema)
export type HfriendRequest = HydratedDocument<IFriendRequest>