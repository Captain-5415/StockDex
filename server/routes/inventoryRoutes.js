
const express = require("express");
const router = express.Router();

const {
    getInventory,
    getInventoryByProduct,
    getInventorySummary,
    getLowStockProducts,
} = require("../controllers/inventoryController");

const { protect } = require("../middleware/authMiddleware");

// All inventory routes require authentication
router.use(protect);

// Inventory read routes: admin, manager and staff
router.get("/", getInventory);
router.get("/summary", getInventorySummary);
router.get("/low-stock", getLowStockProducts);
router.get("/product/:productId", getInventoryByProduct);

module.exports = router;
