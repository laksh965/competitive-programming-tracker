const express = require("express");

const router = express.Router();

const {
    register,
    login,
    getProfile,
    updateCodeforcesHandle,
    updateLeetcodeUsername,
    updateCodechefHandle,
    updateGfgHandle,
    updateNotificationPreferences,
    sendTestNotificationEmail,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

router.post("/register", register);

router.post("/login", login);

router.get("/profile", protect, getProfile);

router.put("/codeforces", protect, updateCodeforcesHandle);

router.put("/leetcode", protect, updateLeetcodeUsername);

router.put("/codechef", protect, updateCodechefHandle);

router.put("/gfg", protect, updateGfgHandle);

router.put("/notifications", protect, updateNotificationPreferences);

router.post("/notifications/test", protect, sendTestNotificationEmail);

module.exports = router;