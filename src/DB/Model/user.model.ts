import mongoose, { HydratedDocument } from "mongoose";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum/index.js";
import { IUser } from "../../common/interface";
import { hash } from "../../common/security/hash.security.js";
import { encryption } from "../../common/security/encryption.security.js";

const userSchema = new mongoose.Schema<IUser>({

    firstName: {
        type: String,
        minLength: 2,
        maxLength: 25,
        required: true
    },

    lastName: {
        type: String,
        minLength: 2,
        maxLength: 25,
        required: true
    },

    email: {
        type: String,
        unique: true,
        required: true
    },


    password: {
        type: String,
        required: function (): boolean {
            return this.provider == ProviderEnum.SYSTEM
        }
    },

    friends: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    blocked: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    phone: String,
    DOB: Date,
    confirmEmail: Date,
    image: String,
    coverImage: [String],
    changeCredentialsTime: Date,
    status: { type: Number, enum: AccountStatusEnum, default: AccountStatusEnum.ACTIVE },
    changeStatusAt: Date,

    gender: {
        type: Number,
        enum: GenderEnum,
        default: GenderEnum.MALE
    },
    role: {
        type: Number,
        enum: RoleEnum,
        default: RoleEnum.USER
    },
    provider: {
        type: Number,
        enum: ProviderEnum,
        default: ProviderEnum.SYSTEM
    }


}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: {
        virtuals: true,
        transform: (doc, ret) => {
            const { password, ...safeUser } = ret
            return safeUser
        }
    },
    strict: true,
    strictQuery: true,
    autoIndex: true
})

userSchema.virtual("username").set(function (value) {
    const [firstName, lastName] = value?.split(" ") || [];
    this.set({ firstName, lastName });
}).get(function () {
    return `${this.firstName} ${this.lastName}`
})

userSchema.pre('save', async function () {

    if (this.isModified("password")) {
        this.password = await hash(this.password)
    }
    if (this.isModified("phone")) {
        this.phone = await encryption(this.phone as string)
    }
})

userSchema.pre(["findOne", "find", "countDocuments"], function () {
    const query = this.getFilter();
    if (query.paranoid != false)
        this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } })

})

userSchema.pre(["updateOne", "updateMany", "findOneAndUpdate"], function () {
    const query = this.getFilter();
    const update = this.getUpdate() as HUser
    if (update.status == AccountStatusEnum.ACTIVE) {
        this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVED } })
    } else if (update.status == AccountStatusEnum.ARCHIVED) {
        this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } })
    }
    if (!update.status && query.paranoid != false) {
        this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } })
    }

    this.setUpdate({
        ...this.getUpdate(),
        ...(update.status ? { changeStatusAt: new Date() } : {})
    })
})

userSchema.pre(["deleteOne", "deleteMany", "findOneAndDelete"], function () {
    const query = this.getFilter();

    if (!query.force) {
        this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVED } })
    }
})


export const UserModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema)
export type HUser = HydratedDocument<IUser>