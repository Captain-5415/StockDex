
const express = require("express");
const router = express.Router();

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All product routes require authentication
router.use(protect);

// Read products: admin, manager and staff
router.get("/", getProducts);
router.get("/:id", getProductById);

// Create and update: admin and manager
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createProduct
);

router.put(
    "/:id",
    authorizeRoles("admin", "manager"),
    updateProduct
);

// Delete: admin only
router.delete(
    "/:id",
    authorizeRoles("admin"),
    deleteProduct
);

module.exports = router;
