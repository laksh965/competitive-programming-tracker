const axios = require("axios");
const cheerio = require("cheerio");

const getUserInfo = async (username) => {
    const url = `https://www.codechef.com/users/${username}`;
    try {
        const { data, request } = await axios.get(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
            }
        });

        // CodeChef redirects to home page if user does not exist
        if (request.res.responseUrl === "https://www.codechef.com/" || request.res.responseUrl === "https://www.codechef.com") {
            throw new Error("CodeChef user not found");
        }

        const $ = cheerio.load(data);
        
        // Extract rating
        const ratingText = $(".rating-number").first().text().trim();
        if (!ratingText) {
            throw new Error("CodeChef profile structure changed or user not found");
        }
        const rating = parseInt(ratingText) || 0;

        // Extract stars
        const starsText = $(".rating-star").first().text().trim() || $(".rating").first().text().trim() || "";
        const stars = starsText.replace(/\s+/g, "");

        // Extract highest rating
        const headerText = $(".rating-header").text() || "";
        const highestRatingMatch = headerText.match(/Highest Rating\s*(\d+)/i);
        const highestRating = highestRatingMatch ? parseInt(highestRatingMatch[1]) : rating;

        // Extract rank
        const ranksText = $(".rating-ranks").text().replace(/\s+/g, " ").trim();
        const globalRankMatch = ranksText.match(/Global Rank\s*(\d+)/i) || ranksText.match(/Global Rank\s*(\w+)/i);
        const countryRankMatch = ranksText.match(/Country Rank\s*(\d+)/i) || ranksText.match(/Country Rank\s*(\w+)/i);

        const globalRank = globalRankMatch ? globalRankMatch[1] : "N/A";
        const countryRank = countryRankMatch ? countryRankMatch[1] : "N/A";

        // Extract solved count
        const solvedText = $(".problems-solved h3").text() || "";
        const solvedMatch = solvedText.match(/Total Problems Solved:\s*(\d+)/i);
        const totalSolved = solvedMatch ? parseInt(solvedMatch[1]) : 0;

        return {
            username,
            rating,
            stars,
            highestRating,
            globalRank,
            countryRank,
            totalSolved,
        };
    } catch (error) {
        throw new Error(error.message || "Failed to fetch CodeChef user info");
    }
};

const getContestHistory = async (username) => {
    const url = `https://www.codechef.com/users/${username}`;
    try {
        const { data } = await axios.get(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
            }
        });

        // Search for all_rating JS array in the script tags
        const regex = /var\s+all_rating\s*=\s*(\[.*?\]);/s;
        const match = data.match(regex);
        if (!match) return [];

        const contests = JSON.parse(match[1]);
        return contests.map((c) => ({
            contestTitle: c.name,
            rating: parseInt(c.rating),
            rank: parseInt(c.rank) || 0,
            date: c.end_date,
        }));
    } catch (error) {
        return [];
    }
};

const getSolvedProblems = (totalSolved, rating) => {
    // Generate an estimated solved problems difficulty distribution
    let easy = 0, medium = 0, hard = 0;

    if (totalSolved > 0) {
        if (rating < 1400) {
            easy = Math.round(totalSolved * 0.75);
            medium = Math.round(totalSolved * 0.20);
            hard = Math.max(0, totalSolved - easy - medium);
        } else if (rating < 1700) {
            easy = Math.round(totalSolved * 0.65);
            medium = Math.round(totalSolved * 0.25);
            hard = Math.max(0, totalSolved - easy - medium);
        } else if (rating < 2000) {
            easy = Math.round(totalSolved * 0.50);
            medium = Math.round(totalSolved * 0.35);
            hard = Math.max(0, totalSolved - easy - medium);
        } else {
            easy = Math.round(totalSolved * 0.30);
            medium = Math.round(totalSolved * 0.40);
            hard = Math.max(0, totalSolved - easy - medium);
        }
    }

    return {
        totalSolved,
        easy,
        medium,
        hard,
    };
};

module.exports = {
    getUserInfo,
    getContestHistory,
    getSolvedProblems,
};
