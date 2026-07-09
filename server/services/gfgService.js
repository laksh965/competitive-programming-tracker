const axios = require("axios");

const GFG_AXIOS_OPTIONS = {
    timeout: 10000,
    headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
    },
};

const extractJsonString = (html) => {
    try {
        const key = '\\"userData\\":';
        const startIndex = html.indexOf(key);
        if (startIndex === -1) throw new Error("userData not found");

        let i = startIndex + key.length;

        // Find the first opening brace for the JSON object.
        while (i < html.length && html[i] !== '{') i++;
        if (i >= html.length) {
            throw new Error("userData JSON start not found");
        }

        const jsonStart = i;
        let braceCount = 0;
        let endIndex = -1;
        let inString = false;
        let isEscaped = false;

        while (i < html.length) {
            const char = html[i];

            if (isEscaped) {
                isEscaped = false;
            } else if (char === '\\') {
                isEscaped = true;
            } else if (char === '"') {
                inString = !inString;
            } else if (!inString) {
                if (char === '{') braceCount++;
                if (char === '}') braceCount--;

                if (braceCount === 0) {
                    endIndex = i + 1;
                    break;
                }
            }

            i++;
        }

        if (endIndex === -1) {
            throw new Error("userData JSON end not found");
        }

        let jsonText = html.slice(jsonStart, endIndex);
        jsonText = jsonText.replace(/\\"/g, '"');
        const userData = JSON.parse(jsonText);
        return userData?.data ?? null;
    } catch (error) {
        console.error('Error parsing JSON:', error.message);
        return null;
    }
};

const extractProblemStats = (result) => {
    if (!result || typeof result !== "object") {
        return { School: 0, Basic: 0, Easy: 0, Medium: 0, Hard: 0 };
    }
    const counts = Object.fromEntries(
        Object.entries(result).map(([key, value]) => [
            key,
            value && typeof value === "object" ? Object.keys(value).length : 0,
        ])
    );
    return {
        School: counts.School || 0,
        Basic: counts.Basic || 0,
        Easy: counts.Easy || 0,
        Medium: counts.Medium || 0,
        Hard: counts.Hard || 0,
    };
};

const getUserInfo = async (username) => {
    try {
        const decodedUsername = decodeURIComponent(username);
        const url = `https://www.geeksforgeeks.org/profile/${encodeURIComponent(decodedUsername)}?tab=activity`;
        const { data: html } = await axios.get(url, GFG_AXIOS_OPTIONS);

        const userData = extractJsonString(html);
        if (!userData) {
            throw new Error("GeeksforGeeks user not found or profile is private");
        }

        return {
            username: decodedUsername,
            name: userData.name || decodedUsername,
            score: userData.score || 0,
            totalSolved: userData.total_problems_solved || 0,
            instituteRank: userData.institute_rank || "N/A",
            instituteName: userData.institute_name || "N/A",
            streak: userData.pod_solved_longest_streak || 0,
            currentStreak: userData.pod_solved_current_streak || 0,
        };
    } catch (error) {
        throw new Error(error.message || "Failed to fetch GeeksforGeeks user info");
    }
};

const getSolvedProblems = async (username) => {
    try {
        const decodedUsername = decodeURIComponent(username);
        const response = await axios.post(
            'https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/',
            { handle: decodedUsername },
            GFG_AXIOS_OPTIONS
        );

        const result = response.data.result || {};
        const problemStats = extractProblemStats(result);

        // Group School, Basic, Easy as easy
        const easyCount = problemStats.School + problemStats.Basic + problemStats.Easy;
        const mediumCount = problemStats.Medium;
        const hardCount = problemStats.Hard;

        // Extract dates of solved problems for the daily activity heatmap
        const solvedDates = [];
        Object.keys(result).forEach((category) => {
            const problems = result[category];
            if (problems && typeof problems === "object") {
                Object.values(problems).forEach((prob) => {
                    if (prob && prob.user_subtime) {
                        const dateStr = prob.user_subtime.split(' ')[0]; // 'YYYY-MM-DD'
                        if (dateStr) solvedDates.push(dateStr);
                    }
                });
            }
        });

        return {
            totalSolved: easyCount + mediumCount + hardCount,
            easy: easyCount,
            medium: mediumCount,
            hard: hardCount,
            solvedDates,
        };
    } catch (error) {
        // Return fallback default values instead of throwing, to avoid breaking dashboard load
        console.error(`Error fetching GFG solved problems for ${username}:`, error.message);
        return {
            totalSolved: 0,
            easy: 0,
            medium: 0,
            hard: 0,
            solvedDates: [],
        };
    }
};

module.exports = {
    getUserInfo,
    getSolvedProblems,
};
