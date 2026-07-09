const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        contestId: {
            type: String,
            required: true,
        },

        contestName: {
            type: String,
            required: true,
        },

        platform: {
            type: String,
            required: true,
        },

        type: {
            type: String,
            enum: ["reminder", "performance", "skip"],
            required: true,
        },

        sentAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate notifications of same type for a user on a specific contest
notificationSchema.index({ user: 1, contestId: 1, type: 1 }, { unique: true });

module.exports = mongoose.model("Notification", notificationSchema);
