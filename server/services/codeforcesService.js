const axios = require("axios");

const getUserInfo = async (handle) => {
    const response = await axios.get(
        `https://codeforces.com/api/user.info?handles=${handle}`
    );

    return response.data.result[0];
};

const getContestHistory = async (handle) => {
    const response = await axios.get(
        `https://codeforces.com/api/user.rating?handle=${handle}`
    );

    return response.data.result;
};

const getSolvedProblems = async (handle) => {
    const response = await axios.get(
        `https://codeforces.com/api/user.status?handle=${handle}`
    );

    const submissions = response.data.result;

    const solvedProblems = new Set();
    const solvedDates = [];

    let easy = 0;
    let medium = 0;
    let hard = 0;

    submissions.forEach((submission) => {
        if (
            submission.verdict === "OK" &&
            submission.problem.rating
        ) {
            const key = `${submission.problem.contestId}-${submission.problem.index}`;

            if (!solvedProblems.has(key)) {
                solvedProblems.add(key);

                const dateStr = new Date(submission.creationTimeSeconds * 1000).toISOString().split('T')[0];
                solvedDates.push(dateStr);

                const rating = submission.problem.rating;

                if (rating <= 1200)
                    easy++;
                else if (rating <= 1800)
                    medium++;
                else
                    hard++;
            }
        }
    });

    return {
        totalSolved: solvedProblems.size,
        easy,
        medium,
        hard,
        solvedDates,
    };
};

module.exports = {
    getUserInfo,
    getContestHistory,
    getSolvedProblems,
};