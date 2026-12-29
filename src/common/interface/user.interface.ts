import mongoose from "mongoose";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../enum";

export interface IUser {
    status: AccountStatusEnum;
    changeStatusAt?: Date;
    firstName: string;
    lastName: string;
    username?: string;
    email: string;
    password: string;
    gender: GenderEnum;
    role: RoleEnum;
    provider: ProviderEnum;
    phone?: string;
    DOB?: string;
    confirmEmail?: string;
    image?: string;
    coverImage?: string[];
    friends: mongoose.Types.ObjectId[] | IUser[];
    blocked: mongoose.Types.ObjectId[] | IUser[];
    changeCredentialsTime?: Date;
    createdAt: string;
    updateAt: string;
}