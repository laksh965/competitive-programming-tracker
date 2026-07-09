const User = require("../models/User");
const codeforcesService = require("../services/codeforcesService");
const leetcodeService = require("../services/leetcodeService");
const codechefService = require("../services/codechefService");
const gfgService = require("../services/gfgService");

const getDashboard = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user.codeforcesHandle && !user.leetcodeUsername && !user.codechefHandle && !user.gfgHandle) {
            return res.status(400).json({
                message: "No handles added",
            });
        }

        const dailySolves = {};

        let codeforces = null;
        let leetcode = null;
        let codechef = null;
        let gfg = null;

        const tasks = [];

        if (user.codeforcesHandle) {
            tasks.push((async () => {
                try {
                    const profile = await codeforcesService.getUserInfo(user.codeforcesHandle);
                    const contests = await codeforcesService.getContestHistory(user.codeforcesHandle);
                    const solved = await codeforcesService.getSolvedProblems(user.codeforcesHandle);
                    codeforces = { profile, contests, solved };

                    // Add to daily solves heatmap
                    if (solved && solved.solvedDates) {
                        solved.solvedDates.forEach((dateStr) => {
                            dailySolves[dateStr] = (dailySolves[dateStr] || 0) + 1;
                        });
                    }
                } catch (err) {
                    console.error("Error fetching Codeforces stats:", err.message);
                }
            })());
        }

        if (user.leetcodeUsername) {
            tasks.push((async () => {
                try {
                    const profile = await leetcodeService.getUserInfo(user.leetcodeUsername);
                    const contests = await leetcodeService.getContestHistory(user.leetcodeUsername);
                    const solved = await leetcodeService.getSolvedProblems(user.leetcodeUsername);
                    leetcode = { profile, contests, solved };

                    // Fetch submission calendar for heatmap
                    const calendarStr = await leetcodeService.getSubmissionCalendar(user.leetcodeUsername);
                    try {
                        const calendar = JSON.parse(calendarStr);
                        Object.entries(calendar).forEach(([timestampStr, count]) => {
                            const timestamp = parseInt(timestampStr) * 1000;
                            const dateStr = new Date(timestamp).toISOString().split("T")[0];
                            dailySolves[dateStr] = (dailySolves[dateStr] || 0) + count;
                        });
                    } catch (parseErr) {
                        console.error("Failed to parse LeetCode submission calendar", parseErr.message);
                    }
                } catch (err) {
                    console.error("Error fetching LeetCode stats:", err.message);
                }
            })());
        }

        if (user.codechefHandle) {
            tasks.push((async () => {
                try {
                    const profile = await codechefService.getUserInfo(user.codechefHandle);
                    const contests = await codechefService.getContestHistory(user.codechefHandle);
                    const solved = codechefService.getSolvedProblems(profile.totalSolved, profile.rating);
                    codechef = { profile, contests, solved };

                    // Add CodeChef contest days to heatmap (representing solved questions during contests)
                    if (contests && contests.length > 0) {
                        contests.forEach((c) => {
                            if (c.date) {
                                const dateStr = c.date.split(" ")[0]; // "2023-01-11 12:00:00" -> "2023-01-11"
                                dailySolves[dateStr] = (dailySolves[dateStr] || 0) + 2; // assume average 2 solves on contest day
                            }
                        });
                    }
                } catch (err) {
                    console.error("Error fetching CodeChef stats:", err.message);
                }
            })());
        }

        if (user.gfgHandle) {
            tasks.push((async () => {
                try {
                    const profile = await gfgService.getUserInfo(user.gfgHandle);
                    const solved = await gfgService.getSolvedProblems(user.gfgHandle);
                    gfg = { profile, solved };

                    // Add GFG solves to heatmap
                    if (solved && solved.solvedDates) {
                        solved.solvedDates.forEach((dateStr) => {
                            dailySolves[dateStr] = (dailySolves[dateStr] || 0) + 1;
                        });
                    }
                } catch (err) {
                    console.error("Error fetching GeeksforGeeks stats:", err.message);
                }
            })());
        }

        // Fetch all platform statistics in parallel
        await Promise.all(tasks);

        res.json({
            user,
            codeforces,
            leetcode,
            codechef,
            gfg,
            dailySolves,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    getDashboard,
};