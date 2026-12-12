
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in.",
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user || user.status !== "active") {
            return res.status(401).json({
                success: false,
                message: "User account is unavailable.",
            });
        }

        // Only Admin-approved users can access protected routes
        if (user.approvalStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Your account has not been approved.",
            });
        }

        req.user = user;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token.",
        });
    }
};

module.exports = { protect };
