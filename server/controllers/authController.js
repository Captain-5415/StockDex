
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        }
    );
};

// Register user - Admin approval required
const registerUser = async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;

        if (!name || !email || !phone || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required registration fields.",
            });
        }

        // Public registration is restricted to Manager and Staff
        if (!["manager", "staff"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Only Manager and Staff registration is allowed.",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters.",
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim(),
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists.",
            });
        }

        const user = await User.create({
            name,
            email,
            phone,
            password,
            role,
            status: "active",
            approvalStatus: "pending",
        });

        return res.status(201).json({
            success: true,
            message: "Registration submitted successfully. Please wait for Admin approval before logging in.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                status: user.status,
                approvalStatus: user.approvalStatus,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists.",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed.",
        });
    }
};

// Login user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password.",
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        // Check approval before allowing login
        if (user.approvalStatus === "pending") {
            return res.status(403).json({
                success: false,
                message: "Your registration is awaiting Admin approval.",
            });
        }

        if (user.approvalStatus === "rejected") {
            return res.status(403).json({
                success: false,
                message: "Your registration request has been rejected. Please contact the Admin.",
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active.",
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                status: user.status,
                approvalStatus: user.approvalStatus,
            },
        });
    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed.",
        });
    }
};

// Get logged-in user profile
const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phone,
            role: req.user.role,
            status: req.user.status,
            approvalStatus: req.user.approvalStatus,
            lastLogin: req.user.lastLogin,
        },
    });
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
};
