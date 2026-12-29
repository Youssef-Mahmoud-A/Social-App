import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { FriendRequestEnum } from "../enum";

export interface IFriendRequest {
    createdAt?: string;
    updateAt?: string;
    senderId: mongoose.Types.ObjectId | IUser;
    receiverId: mongoose.Types.ObjectId | IUser;
    note?: string;
    status: FriendRequestEnum
}