const axios = require("axios");

const GFG_AXIOS_OPTIONS = {
    timeout: 10000,
    headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
    },
};

const getUpcomingContests = async () => {
    const contests = [];

    // 1. Fetch from Kontests.net API for CF, LC, CC
    try {
        const response = await axios.get("https://kontests.net/api/v1/all", GFG_AXIOS_OPTIONS);
        if (Array.isArray(response.data)) {
            response.data.forEach((c) => {
                let platform = "";
                const site = String(c.site).toLowerCase();
                
                if (site.includes("codeforces")) platform = "Codeforces";
                else if (site.includes("leetcode")) platform = "LeetCode";
                else if (site.includes("code_chef") || site.includes("codechef")) platform = "CodeChef";

                if (platform) {
                    const startTime = new Date(c.start_time);
                    const endTime = new Date(c.end_time);
                    const duration = parseInt(c.duration) || Math.round((endTime - startTime) / 1000);
                    // Create a deterministic unique id for the contest
                    const slug = String(c.name).toLowerCase().replace(/[^a-z0-9]/g, "-");
                    const id = `${platform.toLowerCase()}-${slug}-${startTime.getTime()}`;

                    contests.push({
                        id,
                        name: c.name,
                        platform,
                        startTime,
                        endTime,
                        duration,
                        url: c.url,
                    });
                }
            });
        }
    } catch (error) {
        console.error("Error fetching contests from Kontests.net:", error.message);
    }

    // 2. Fetch from GeeksforGeeks API
    try {
        const url = "https://practiceapi.geeksforgeeks.org/api/v1/events/?type=contest&page_number=1&sub_type=upcoming";
        const response = await axios.get(url, GFG_AXIOS_OPTIONS);
        const data = response.data;
        if (data && data.results && Array.isArray(data.results.upcoming)) {
            data.results.upcoming.forEach((event) => {
                const startTime = new Date(event.start_time || event.startDate);
                const endTime = new Date(event.end_time || event.endDate);
                const duration = Math.round((endTime - startTime) / 1000);
                const slug = event.slug || event.id || String(event.name || "").toLowerCase().replace(/\s+/g, "-");
                const id = `gfg-${slug}-${startTime.getTime()}`;

                contests.push({
                    id,
                    name: event.name || event.title || "GFG Contest",
                    platform: "GeeksforGeeks",
                    startTime,
                    endTime,
                    duration: isNaN(duration) ? 5400 : duration, // Default 1.5h
                    url: `https://practice.geeksforgeeks.org/contest/${slug}`,
                });
            });
        }
    } catch (error) {
        console.error("Error fetching contests from GeeksforGeeks:", error.message);
    }

    // Filter to only include future contests, and sort by start time
    const now = new Date();
    return contests
        .filter((c) => c.startTime > now)
        .sort((a, b) => a.startTime - b.startTime);
};

module.exports = {
    getUpcomingContests,
};
