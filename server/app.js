const express = require("express");
const cors = require("cors");

const app = express();

const dashboardRoutes = require("./routes/dashboardRoutes");

app.use(cors());
app.use(express.json());

const indexRoutes = require("./routes");
const authRoutes = require("./routes/authRoutes");
const codeforcesRoutes = require("./routes/codeforcesRoutes");

app.use("/", indexRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/codeforces", codeforcesRoutes);
app.use("/api/dashboard", dashboardRoutes);

module.exports = app;