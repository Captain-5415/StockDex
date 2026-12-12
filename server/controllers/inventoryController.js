
const Inventory = require("../models/Inventory");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// 1. Get all inventory records
const getInventory = async (req, res) => {
    try {
        const {
            search,
            page = 1,
            limit = 10,
        } = req.query;

        const pageNumber = Math.max(1, parseInt(page, 10) || 1);
        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (search && search.trim()) {
            const products = await Product.find({
                $or: [
                    {
                        name: {
                            $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                            $options: "i",
                        },
                    },
                    {
                        sku: {
                            $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                            $options: "i",
                        },
                    },
                ],
            }).select("_id");

            filter.product = { $in: products.map((product) => product._id) };
        }

        const [inventory, total] = await Promise.all([
            Inventory.find(filter)
                .populate({
                    path: "product",
                    select: "name sku brand category unit reorderLevel status",
                    populate: {
                        path: "category",
                        select: "name",
                    },
                })
                .sort({ updatedAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            Inventory.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: inventory.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: inventory,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch inventory.",
        });
    }
};

// 2. Get inventory by product ID
const getInventoryByProduct = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!isValidId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        const inventory = await Inventory.findOne({
            product: productId,
        }).populate({
            path: "product",
            select: "name sku brand category unit reorderLevel",
            populate: {
                path: "category",
                select: "name",
            },
        });

        if (!inventory) {
            return res.status(404).json({
                success: false,
                message: "Inventory record not found for this product.",
            });
        }

        return res.status(200).json({
            success: true,
            data: inventory,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch inventory record.",
        });
    }
};

// 3. Get inventory summary
const getInventorySummary = async (req, res) => {
    try {
        const summary = await Inventory.aggregate([
            {
                $group: {
                    _id: null,
                    totalProducts: { $sum: 1 },
                    totalQuantity: { $sum: "$quantity" },
                    totalStockValue: { $sum: "$quantity" },
                },
            },
        ]);

        const totalInventoryProducts = summary[0]?.totalProducts || 0;
        const totalQuantity = summary[0]?.totalQuantity || 0;

        const inventoryRecords = await Inventory.find()
            .populate("product", "costPrice sellingPrice");

        let totalStockCostValue = 0;
        let totalStockSellingValue = 0;

        inventoryRecords.forEach((item) => {
            if (item.product) {
                totalStockCostValue +=
                    item.quantity * item.product.costPrice;

                totalStockSellingValue +=
                    item.quantity * item.product.sellingPrice;
            }
        });

        return res.status(200).json({
            success: true,
            data: {
                totalInventoryProducts,
                totalQuantity,
                totalStockCostValue,
                totalStockSellingValue,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to generate inventory summary.",
        });
    }
};

// 4. Get low-stock products
const getLowStockProducts = async (req, res) => {
    try {
        const inventory = await Inventory.find()
            .populate({
                path: "product",
                select: "name sku brand unit status",
            });

        const lowStockProducts = inventory.filter((item) => {
            return (
                item.product &&
                item.product.status === "active" &&
                item.quantity > 0 &&
                item.quantity <= item.reorderLevel
            );
        });

        return res.status(200).json({
            success: true,
            count: lowStockProducts.length,
            data: lowStockProducts,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch low-stock products.",
        });
    }
};

module.exports = {
    getInventory,
    getInventoryByProduct,
    getInventorySummary,
    getLowStockProducts,
};
