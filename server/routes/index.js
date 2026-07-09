const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.send("Competitive Programming Tracker API is running...");
});

module.exports = router;