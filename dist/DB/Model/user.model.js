"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const index_js_1 = require("../../common/enum/index.js");
const hash_security_js_1 = require("../../common/security/hash.security.js");
const encryption_security_js_1 = require("../../common/security/encryption.security.js");
const userSchema = new mongoose_1.default.Schema({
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
        required: function () {
            return this.provider == index_js_1.ProviderEnum.SYSTEM;
        }
    },
    friends: [{ type: mongoose_1.default.Types.ObjectId, ref: 'User' }],
    blocked: [{ type: mongoose_1.default.Types.ObjectId, ref: 'User' }],
    phone: String,
    DOB: Date,
    confirmEmail: Date,
    image: String,
    coverImage: [String],
    changeCredentialsTime: Date,
    status: { type: Number, enum: index_js_1.AccountStatusEnum, default: index_js_1.AccountStatusEnum.ACTIVE },
    changeStatusAt: Date,
    gender: {
        type: Number,
        enum: index_js_1.GenderEnum,
        default: index_js_1.GenderEnum.MALE
    },
    role: {
        type: Number,
        enum: index_js_1.RoleEnum,
        default: index_js_1.RoleEnum.USER
    },
    provider: {
        type: Number,
        enum: index_js_1.ProviderEnum,
        default: index_js_1.ProviderEnum.SYSTEM
    }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: {
        virtuals: true,
        transform: (doc, ret) => {
            const { password, ...safeUser } = ret;
            return safeUser;
        }
    },
    strict: true,
    strictQuery: true,
    autoIndex: true
});
userSchema.virtual("username").set(function (value) {
    const [firstName, lastName] = value?.split(" ") || [];
    this.set({ firstName, lastName });
}).get(function () {
    return `${this.firstName} ${this.lastName}`;
});
userSchema.pre('save', async function () {
    if (this.isModified("password")) {
        this.password = await (0, hash_security_js_1.hash)(this.password);
    }
    if (this.isModified("phone")) {
        this.phone = await (0, encryption_security_js_1.encryption)(this.phone);
    }
});
userSchema.pre(["findOne", "find", "countDocuments"], function () {
    const query = this.getFilter();
    if (query.paranoid != false)
        this.setQuery({ ...query, status: { $ne: index_js_1.AccountStatusEnum.ARCHIVED } });
});
userSchema.pre(["updateOne", "updateMany", "findOneAndUpdate"], function () {
    const query = this.getFilter();
    const update = this.getUpdate();
    if (update.status == index_js_1.AccountStatusEnum.ACTIVE) {
        this.setQuery({ ...query, status: { $eq: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
    else if (update.status == index_js_1.AccountStatusEnum.ARCHIVED) {
        this.setQuery({ ...query, status: { $ne: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
    if (!update.status && query.paranoid != false) {
        this.setQuery({ ...query, status: { $ne: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
    this.setUpdate({
        ...this.getUpdate(),
        ...(update.status ? { changeStatusAt: new Date() } : {})
    });
});
userSchema.pre(["deleteOne", "deleteMany", "findOneAndDelete"], function () {
    const query = this.getFilter();
    if (!query.force) {
        this.setQuery({ ...query, status: { $eq: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
});
exports.UserModel = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
