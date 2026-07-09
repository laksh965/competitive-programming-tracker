require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const scheduler = require("./utils/scheduler");

connectDB();

// Start background notification jobs
scheduler.startJobs();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});