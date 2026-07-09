const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            token = req.headers.authorization.split(" ")[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            console.log("Decoded ID:", decoded.id);

            const user = await User.findById(decoded.id).select("-password");

            console.log("User from DB:", user);

            req.user = user;

            next();
        } catch (error) {
            return res.status(401).json({
                message: "Not Authorized",
            });
        }
    }

    if (!token) {
        return res.status(401).json({
            message: "No Token",
        });
    }
};

module.exports = { protect };