
const express = require("express");
const router = express.Router();

const {
    stockIn,
    stockOut,
    adjustStock,
    returnStock,
    recordDamagedStock,
    getStockMovements,
} = require("../controllers/stockMovementController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All stock movement routes require authentication
router.use(protect);

// View stock movements: admin, manager and staff
router.get("/", getStockMovements);

// Stock operations: admin, manager and staff
router.post("/stock-in", stockIn);
router.post("/stock-out", stockOut);
router.post("/return", returnStock);
router.post("/damaged", recordDamagedStock);

// Stock adjustment: admin and manager only
router.post(
    "/adjustment",
    authorizeRoles("admin", "manager"),
    adjustStock
);

module.exports = router;
