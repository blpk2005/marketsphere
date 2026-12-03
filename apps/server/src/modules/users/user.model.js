import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            select: false,
        },

        role: {
            type: String,
            enum: ["buyer", "seller", "admin"],
            default: "buyer",
            required: true,
        },

        phone: {
            type: String,
            trim: true,
        },

        avatar: {
            type: String,
            default: "",
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        resetPasswordTokenHash: {
            type: String,
            default: null,
            select: false,
        },

        resetPasswordExpiresAt: {
            type: Date,
            default: null,
            select: false,
        },
    },
    { timestamps: true }
);



const User = mongoose.model("User", userSchema);

export default User;