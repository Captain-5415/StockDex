
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getMe,
} = require("../controllers/authController");

const {
    registerValidation,
    loginValidation,
} = require("../middleware/authValidation");

const { protect } = require("../middleware/authMiddleware");

const {
    loginLimiter,
    registerLimiter,
} = require("../middleware/rateLimitMiddleware");

// Public routes with rate limiting
router.post(
    "/register",
    registerLimiter,
    registerValidation,
    registerUser
);

router.post(
    "/login",
    loginLimiter,
    loginValidation,
    loginUser
);

// Protected route
router.get("/me", protect, getMe);

module.exports = router;
