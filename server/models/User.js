const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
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
        },

        codeforcesHandle: {
            type: String,
            default: "",
            trim: true,
        },

        leetcodeUsername: {
            type: String,
            default: "",
            trim: true,
        },

        codechefHandle: {
            type: String,
            default: "",
            trim: true,
        },

        gfgHandle: {
            type: String,
            default: "",
            trim: true,
        },

        emailNotificationsEnabled: {
            type: Boolean,
            default: true,
        },

        contestRemindersEnabled: {
            type: Boolean,
            default: true,
        },

        contestResultsEnabled: {
            type: Boolean,
            default: true,
        },

        reminderDaysBefore: {
            type: Number,
            default: 2,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("User", userSchema);