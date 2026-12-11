
const express = require("express");
const router = express.Router();

const {
    createSalesOrder,
    getSalesOrders,
    getSalesOrderById,
    updateSalesOrderStatus,
    dispatchSalesOrder,
} = require("../controllers/salesOrderController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect);

// View sales orders
router.get("/", getSalesOrders);
router.get("/:id", getSalesOrderById);

// Create sales order
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createSalesOrder
);

// Confirm or cancel sales order
router.patch(
    "/:id/status",
    authorizeRoles("admin", "manager"),
    updateSalesOrderStatus
);

module.exports = router;
