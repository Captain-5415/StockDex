
const express = require("express");
const router = express.Router();

const {
    createPurchaseOrder,
    getPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderStatus,
    receivePurchaseOrder,
} = require("../controllers/procurementController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All procurement routes require authentication
router.use(protect);

// Read purchase orders: admin, manager and staff
router.get("/", getPurchaseOrders);
router.get("/:id", getPurchaseOrderById);

// Create purchase orders: admin and manager
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createPurchaseOrder
);

// Update order status: admin and manager
router.patch(
    "/:id/status",
    authorizeRoles("admin", "manager"),
    updatePurchaseOrderStatus
);

// Receive products: admin and manager
router.post(
    "/:id/receive",
    authorizeRoles("admin", "manager"),
    receivePurchaseOrder
);

module.exports = router;
