const express = require("express");

const router = express.Router();

const {
    getCodeforcesProfile,
    getContestHistoryController,
    getSolvedProblemsController,
} = require("../controllers/codeforcesController");

router.get("/:handle", getCodeforcesProfile);

router.get("/:handle/contests", getContestHistoryController);

router.get("/:handle/solved", getSolvedProblemsController);

module.exports = router;