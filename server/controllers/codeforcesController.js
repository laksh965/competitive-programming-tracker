const {
    getUserInfo,
    getContestHistory,
    getSolvedProblems,
} = require("../services/codeforcesService");

const getCodeforcesProfile = async (req, res) => {
    try {
        const { handle } = req.params;

        const data = await getUserInfo(handle);

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch Codeforces profile",
        });
    }
};

const getContestHistoryController = async (req, res) => {
    try {
        const { handle } = req.params;

        const contests = await getContestHistory(handle);

        res.status(200).json(contests);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch contest history",
        });
    }
};

const getSolvedProblemsController = async (req, res) => {
    try {
        const { handle } = req.params;

        const data = await getSolvedProblems(handle);

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch solved problems",
        });
    }
};

module.exports = {
    getCodeforcesProfile,
    getContestHistoryController,
    getSolvedProblemsController,
};