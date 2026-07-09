const cron = require("node-cron");
const User = require("../models/User");
const Notification = require("../models/Notification");
const contestService = require("../services/contestService");
const emailService = require("../services/emailService");

// Platform services
const codeforcesService = require("../services/codeforcesService");
const leetcodeService = require("../services/leetcodeService");
const codechefService = require("../services/codechefService");

// Process upcoming contest reminders
const checkContestReminders = async () => {
    try {
        console.log("🕒 Running contest reminders check...");
        const upcomingContests = await contestService.getUpcomingContests();
        if (upcomingContests.length === 0) {
            console.log("No upcoming contests found.");
            return;
        }

        const users = await User.find({
            emailNotificationsEnabled: true,
            contestRemindersEnabled: true,
        });

        for (const user of users) {
            const reminderTimeLimitMs = (user.reminderDaysBefore || 2) * 24 * 60 * 60 * 1000;
            const now = new Date();

            for (const contest of upcomingContests) {
                // Verify user has linked this platform
                let isLinked = false;
                if (contest.platform === "Codeforces" && user.codeforcesHandle) isLinked = true;
                else if (contest.platform === "LeetCode" && user.leetcodeUsername) isLinked = true;
                else if (contest.platform === "CodeChef" && user.codechefHandle) isLinked = true;
                else if (contest.platform === "GeeksforGeeks" && user.gfgHandle) isLinked = true;

                if (!isLinked) continue;

                // Check if contest starts within the reminder window
                const timeDiff = contest.startTime - now;
                if (timeDiff > 0 && timeDiff <= reminderTimeLimitMs) {
                    // Check if reminder was already sent
                    const alreadySent = await Notification.findOne({
                        user: user._id,
                        contestId: contest.id,
                        type: "reminder",
                    });

                    if (!alreadySent) {
                        try {
                            await emailService.sendContestReminderEmail(user, contest);
                            await Notification.create({
                                user: user._id,
                                contestId: contest.id,
                                contestName: contest.name,
                                platform: contest.platform,
                                type: "reminder",
                            });
                            console.log(`Reminder email sent to ${user.email} for ${contest.name}`);
                        } catch (emailErr) {
                            console.error(`Failed to send reminder email to ${user.email}:`, emailErr.message);
                        }
                    }
                }
            }
        }
    } catch (err) {
        console.error("Error in checkContestReminders job:", err.message);
    }
};

// Process ended contest performance updates
const checkContestResults = async () => {
    try {
        console.log("🕒 Running contest result checks...");
        const users = await User.find({
            emailNotificationsEnabled: true,
            contestResultsEnabled: true,
        });

        for (const user of users) {
            // 1. Check Codeforces results
            if (user.codeforcesHandle) {
                try {
                    const history = await codeforcesService.getContestHistory(user.codeforcesHandle);
                    for (const item of history) {
                        const contestId = `cf-${item.contestId}`;
                        const alreadySent = await Notification.findOne({
                            user: user._id,
                            contestId,
                            type: "performance",
                        });

                        if (!alreadySent) {
                            const delta = item.newRating - item.oldRating;
                            const summary = delta >= 0 
                                ? `Excellent performance! Rating increased by ${delta} points. 📈` 
                                : `Tough round. Rating decreased by ${Math.abs(delta)} points. Analyze your submissions and keep practicing! 💪`;

                            await emailService.sendContestResultEmail(user, {
                                platform: "Codeforces",
                                contestName: item.contestName,
                                rank: item.rank,
                                ratingChange: delta,
                                newRating: item.newRating,
                                summary,
                                standingsUrl: `https://codeforces.com/contest/${item.contestId}`,
                                submissionsUrl: `https://codeforces.com/submissions/${user.codeforcesHandle}`,
                            });

                            await Notification.create({
                                user: user._id,
                                contestId,
                                contestName: item.contestName,
                                platform: "Codeforces",
                                type: "performance",
                            });
                            console.log(`CF performance email sent to ${user.email} for ${item.contestName}`);
                        }
                    }
                } catch (cfErr) {
                    console.error(`Failed to check Codeforces results for ${user.codeforcesHandle}:`, cfErr.message);
                }
            }

            // 2. Check LeetCode results
            if (user.leetcodeUsername) {
                try {
                    const history = await leetcodeService.getContestHistory(user.leetcodeUsername);
                    for (const item of history) {
                        const slug = String(item.contestTitle).toLowerCase().replace(/[^a-z0-9]/g, "-");
                        const contestId = `lc-${slug}`;
                        
                        const alreadySent = await Notification.findOne({
                            user: user._id,
                            contestId,
                            type: "performance",
                        });

                        if (!alreadySent) {
                            await emailService.sendContestResultEmail(user, {
                                platform: "LeetCode",
                                contestName: item.contestTitle,
                                rank: item.ranking,
                                newRating: item.rating,
                                summary: `Congratulations! You participated in LeetCode's contest and placed rank ${item.ranking}. Rating updated to ${item.rating}. 🚀`,
                                standingsUrl: `https://leetcode.com/contest/${slug}`,
                                submissionsUrl: `https://leetcode.com/${user.leetcodeUsername}`,
                            });

                            await Notification.create({
                                user: user._id,
                                contestId,
                                contestName: item.contestTitle,
                                platform: "LeetCode",
                                type: "performance",
                            });
                            console.log(`LC performance email sent to ${user.email} for ${item.contestTitle}`);
                        }
                    }
                } catch (lcErr) {
                    console.error(`Failed to check LeetCode results for ${user.leetcodeUsername}:`, lcErr.message);
                }
            }

            // 3. Check CodeChef results
            if (user.codechefHandle) {
                try {
                    const history = await codechefService.getContestHistory(user.codechefHandle);
                    for (const item of history) {
                        const slug = String(item.contestTitle).toLowerCase().replace(/[^a-z0-9]/g, "-");
                        const contestId = `cc-${slug}`;

                        const alreadySent = await Notification.findOne({
                            user: user._id,
                            contestId,
                            type: "performance",
                        });

                        if (!alreadySent) {
                            await emailService.sendContestResultEmail(user, {
                                platform: "CodeChef",
                                contestName: item.contestTitle,
                                rank: item.rank,
                                newRating: item.rating,
                                summary: `Great attempt on CodeChef! You placed rank ${item.rank} and updated your rating to ${item.rating}.`,
                                standingsUrl: `https://www.codechef.com/${item.contestTitle}`,
                                submissionsUrl: `https://www.codechef.com/users/${user.codechefHandle}`,
                            });

                            await Notification.create({
                                user: user._id,
                                contestId,
                                contestName: item.contestTitle,
                                platform: "CodeChef",
                                type: "performance",
                            });
                            console.log(`CodeChef performance email sent to ${user.email} for ${item.contestTitle}`);
                        }
                    }
                } catch (ccErr) {
                    console.error(`Failed to check CodeChef results for ${user.codechefHandle}:`, ccErr.message);
                }
            }
        }
    } catch (err) {
        console.error("Error in checkContestResults job:", err.message);
    }
};

const startJobs = () => {
    console.log("⏰ Initializing background contest notification schedules...");
    
    // Check reminders every hour (at minute 0)
    cron.schedule("0 * * * *", checkContestReminders);

    // Check performance results every hour (at minute 30)
    cron.schedule("30 * * * *", checkContestResults);

    // Run immediately on server start to catch up
    setTimeout(() => {
        checkContestReminders();
        checkContestResults();
    }, 5000);
};

module.exports = {
    startJobs,
    checkContestReminders,
    checkContestResults,
};
