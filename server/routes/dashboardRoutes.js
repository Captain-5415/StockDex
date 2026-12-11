
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");

// All dashboard routes require authentication
router.use(protect);

// Dashboard statistics
router.get("/stats", getDashboardStats);

module.exports = router;
