import mongoose from "mongoose";
import crypto from "crypto";
import { hashPassword } from "../utils/encryption";
import type { User } from "../types/user";
import { ROLES } from "../utils/constant";

const Schema = mongoose.Schema;

const UserSchema = new Schema<User>({
    fullName: {
        type: Schema.Types.String,
        required: true,
    },
    username: {
        type: Schema.Types.String,
        required: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: Schema.Types.String,
        required: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: Schema.Types.String,
        required: true
    },
    role: {
        type: Schema.Types.String,
        enum: [ROLES.ADMIN, ROLES.USER],
        default: ROLES.USER   
    },
    profilePicture: {
        type: Schema.Types.String,
        default: "user.jpg"
    },
    isActive: {
        type: Schema.Types.Boolean,
        default: false
    },
    activationCode: {
        type: Schema.Types.String,
    },
    activationCodeExpiresAt: {
        type: Schema.Types.Date,
    },
    activationEmailSentAt: {
        type: Schema.Types.Date,
    },
}, {timestamps: true});

UserSchema.index({ username: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
UserSchema.index({ email: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

UserSchema.pre("save", async function () {
    const user = this;
    // Hash password hanya saat password baru atau diubah.
    if (user.isModified("password")) user.password = await hashPassword(user.password);
    // Akun baru mendapat kode aktivasi yang berlaku selama 24 jam.
    if (user.isNew && !user.isActive && !user.activationCode) {
        user.activationCode = crypto.randomBytes(32).toString("hex");
        user.activationCodeExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    }
});

UserSchema.methods.toJSON = function () {
    const user = this.toObject();
    // Field ini tidak boleh ikut keluar dalam respons API.
    delete user.password;
    delete user.activationCode;
    delete user.activationCodeExpiresAt;
    delete user.activationEmailSentAt;
    return user;
}
const UserModel = mongoose.model("User", UserSchema);

export default UserModel;
