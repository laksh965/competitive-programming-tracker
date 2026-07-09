const axios = require("axios");

const LEETCODE_GQL_URL = "https://leetcode.com/graphql";

const getUserInfo = async (username) => {
    const query = `
        query userContestRankingInfo($username: String!) {
            matchedUser(username: $username) {
                username
            }
            userContestRanking(username: $username) {
                rating
                attendedContestsCount
                globalRanking
            }
        }
    `;

    try {
        const response = await axios.post(LEETCODE_GQL_URL, {
            query,
            variables: { username },
        });

        const data = response.data.data;
        if (!data.matchedUser) {
            throw new Error("LeetCode user not found");
        }

        const info = data.userContestRanking || {
            rating: 0,
            attendedContestsCount: 0,
            globalRanking: 0,
        };

        return {
            username: data.matchedUser.username,
            rating: Math.round(info.rating),
            attendedContestsCount: info.attendedContestsCount,
            globalRanking: info.globalRanking,
        };
    } catch (error) {
        throw new Error(error.message || "Failed to fetch LeetCode user info");
    }
};

const getContestHistory = async (username) => {
    const query = `
        query userContestRankingHistory($username: String!) {
            userContestRankingHistory(username: $username) {
                attended
                rating
                ranking
                contest {
                    title
                    startTime
                }
            }
        }
    `;

    try {
        const response = await axios.post(LEETCODE_GQL_URL, {
            query,
            variables: { username },
        });

        const history = response.data.data?.userContestRankingHistory || [];
        // Filter history to only include attended contests and map it nicely
        return history
            .filter((item) => item.attended)
            .map((item) => ({
                contestTitle: item.contest.title,
                rating: Math.round(item.rating),
                ranking: item.ranking,
                startTime: item.contest.startTime,
            }));
    } catch (error) {
        return [];
    }
};

const getSolvedProblems = async (username) => {
    const query = `
        query userProblemsSolved($username: String!) {
            matchedUser(username: $username) {
                submitStats {
                    acSubmissionNum {
                        difficulty
                        count
                    }
                }
            }
        }
    `;

    try {
        const response = await axios.post(LEETCODE_GQL_URL, {
            query,
            variables: { username },
        });

        const matchedUser = response.data.data?.matchedUser;
        if (!matchedUser) {
            throw new Error("LeetCode user not found");
        }

        const stats = matchedUser.submitStats.acSubmissionNum;
        let total = 0, easy = 0, medium = 0, hard = 0;

        stats.forEach((item) => {
            if (item.difficulty === "All") total = item.count;
            else if (item.difficulty === "Easy") easy = item.count;
            else if (item.difficulty === "Medium") medium = item.count;
            else if (item.difficulty === "Hard") hard = item.count;
        });

        return {
            totalSolved: total,
            easy,
            medium,
            hard,
        };
    } catch (error) {
        throw new Error(error.message || "Failed to fetch LeetCode solved problems");
    }
};

const getSubmissionCalendar = async (username) => {
    const query = `
        query userCalendar($username: String!) {
            matchedUser(username: $username) {
                userCalendar {
                    submissionCalendar
                }
            }
        }
    `;

    try {
        const response = await axios.post(LEETCODE_GQL_URL, {
            query,
            variables: { username },
        });
        return response.data.data?.matchedUser?.userCalendar?.submissionCalendar || "{}";
    } catch (error) {
        console.error("Error fetching LeetCode calendar:", error.message);
        return "{}";
    }
};

module.exports = {
    getUserInfo,
    getContestHistory,
    getSolvedProblems,
    getSubmissionCalendar,
};
