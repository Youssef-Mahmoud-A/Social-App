import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { PrivacyEnum, ReactionEnum } from "../enum";


export interface IReaction {

    content: string;
    attachment: string[];
    createdAt?: Date;
    updateAt?: Date;
    createdBy: mongoose.Types.ObjectId | IUser;
    reaction: ReactionEnum
}

export interface IPost {

    folderId: number;
    createdBy: mongoose.Types.ObjectId | IUser;
    privacy: PrivacyEnum;
    content: string;
    attachments: string[];
    mentions?: mongoose.Types.ObjectId[] | IUser[];
    sharedBy: mongoose.Types.ObjectId[] | IUser[];
    allowShare: boolean;
    reactions: IReaction[];
    createdAt?: Date;
    updateAt?: Date;

}