const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");
const emailService = require("../services/emailService");

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        res.status(201).json({
            message: "User registered successfully",
            user,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid Credentials",
            });
        }

        res.status(200).json({
            message: "Login Successful",
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                codeforcesHandle: user.codeforcesHandle,
                leetcodeUsername: user.leetcodeUsername,
            },
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getProfile = async (req, res) => {
    res.status(200).json(req.user);
};

const updateCodeforcesHandle = async (req, res) => {
    try {

        const { codeforcesHandle } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        user.codeforcesHandle = codeforcesHandle;

        await user.save();

        res.status(200).json({
            message: "Codeforces handle updated successfully",
            user,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const updateLeetcodeUsername = async (req, res) => {
    try {
        const { leetcodeUsername } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        user.leetcodeUsername = leetcodeUsername;

        await user.save();

        res.status(200).json({
            message: "LeetCode username updated successfully",
            user,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const updateCodechefHandle = async (req, res) => {
    try {
        const { codechefHandle } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        user.codechefHandle = codechefHandle;

        await user.save();

        res.status(200).json({
            message: "CodeChef handle updated successfully",
            user,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const updateGfgHandle = async (req, res) => {
    try {
        const { gfgHandle } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        user.gfgHandle = gfgHandle;

        await user.save();

        res.status(200).json({
            message: "GeeksforGeeks handle updated successfully",
            user,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const updateNotificationPreferences = async (req, res) => {
    try {
        const {
            emailNotificationsEnabled,
            contestRemindersEnabled,
            contestResultsEnabled,
            reminderDaysBefore,
        } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        if (emailNotificationsEnabled !== undefined) user.emailNotificationsEnabled = emailNotificationsEnabled;
        if (contestRemindersEnabled !== undefined) user.contestRemindersEnabled = contestRemindersEnabled;
        if (contestResultsEnabled !== undefined) user.contestResultsEnabled = contestResultsEnabled;
        if (reminderDaysBefore !== undefined) user.reminderDaysBefore = reminderDaysBefore;

        await user.save();

        res.status(200).json({
            message: "Notification preferences updated successfully",
            user,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const sendTestNotificationEmail = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        await emailService.sendTestEmail(user);

        res.status(200).json({
            message: "Test email dispatched successfully",
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateCodeforcesHandle,
    updateLeetcodeUsername,
    updateCodechefHandle,
    updateGfgHandle,
    updateNotificationPreferences,
    sendTestNotificationEmail,
};