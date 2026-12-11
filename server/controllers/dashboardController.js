
const Product = require("../models/Product");
const Category = require("../models/Category");
const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");
const Vendor = require("../models/Vendor");
const PurchaseOrder = require("../models/PurchaseOrder");
const SalesOrder = require("../models/SalesOrder");
const Dispatch = require("../models/Dispatch");

const getStatusCounts = (results, statuses) => {
    const counts = Object.fromEntries(statuses.map((status) => [status, 0]));

    results.forEach((item) => {
        counts[item._id] = item.count;
    });

    return counts;
};

const getDashboardStats = async (req, res) => {
    try {
        const [
            totalProducts,
            totalCategories,
            totalVendors,
            totalSalesOrders,
            inventorySummary,
            inventoryValuation,
            lowStockProducts,
            outOfStockProducts,
            pendingPurchaseOrders,
            pendingDispatches,
            purchaseOrderStatuses,
            salesOrderStatuses,
            dispatchStatuses,
            recentStockMovements,
        ] = await Promise.all([
            Product.countDocuments(),
            Category.countDocuments(),
            Vendor.countDocuments(),
            SalesOrder.countDocuments(),

            Inventory.aggregate([
                {
                    $group: {
                        _id: null,
                        totalQuantity: { $sum: "$quantity" },
                    },
                },
            ]),

            // Inventory value = quantity * product cost price
            Inventory.aggregate([
                {
                    $lookup: {
                        from: "products",
                        localField: "product",
                        foreignField: "_id",
                        as: "productDetails",
                    },
                },
                {
                    $unwind: {
                        path: "$productDetails",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $group: {
                        _id: null,
                        totalInventoryValue: {
                            $sum: {
                                $multiply: [
                                    "$quantity",
                                    { $ifNull: ["$productDetails.costPrice", 0] },
                                ],
                            },
                        },
                    },
                },
            ]),

            Inventory.aggregate([
                {
                    $match: {
                        $expr: {
                            $and: [
                                { $gt: ["$quantity", 0] },
                                { $lte: ["$quantity", "$reorderLevel"] },
                            ],
                        },
                    },
                },
                {
                    $lookup: {
                        from: "products",
                        localField: "product",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },
                {
                    $project: {
                        _id: 1,
                        quantity: 1,
                        reorderLevel: 1,
                        product: {
                            _id: "$product._id",
                            name: "$product.name",
                            sku: "$product.sku",
                        },
                    },
                },
                { $sort: { quantity: 1 } },
            ]),

            Inventory.aggregate([
                { $match: { quantity: 0 } },
                {
                    $lookup: {
                        from: "products",
                        localField: "product",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },
                {
                    $project: {
                        _id: 1,
                        quantity: 1,
                        product: {
                            _id: "$product._id",
                            name: "$product.name",
                            sku: "$product.sku",
                        },
                    },
                },
            ]),

            PurchaseOrder.countDocuments({
                status: { $in: ["draft", "ordered", "partially_received"] },
            }),

            Dispatch.countDocuments({
                status: { $in: ["dispatched", "in_transit"] },
            }),

            PurchaseOrder.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),

            SalesOrder.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),

            Dispatch.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),

            StockMovement.find()
                .populate("product", "name sku")
                .populate("performedBy", "name email")
                .sort({ movementDate: -1 })
                .limit(10)
                .lean(),
        ]);

        const totalInventoryQuantity =
            inventorySummary[0]?.totalQuantity || 0;

        const totalInventoryValue = Number(
            (inventoryValuation[0]?.totalInventoryValue || 0).toFixed(2)
        );

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully.",
            data: {
                summary: {
                    totalProducts,
                    totalCategories,
                    totalVendors,
                    totalSalesOrders,
                },

                inventory: {
                    totalQuantity: totalInventoryQuantity,
                    totalInventoryValue,
                    lowStockCount: lowStockProducts.length,
                    outOfStockCount: outOfStockProducts.length,
                    lowStockProducts,
                    outOfStockProducts,
                },

                orders: {
                    pendingPurchaseOrders,
                    pendingDispatches,

                    purchaseOrderStatuses: getStatusCounts(
                        purchaseOrderStatuses,
                        ["draft", "ordered", "partially_received", "received", "cancelled"]
                    ),

                    salesOrderStatuses: getStatusCounts(
                        salesOrderStatuses,
                        ["draft", "confirmed", "partially_dispatched", "dispatched", "cancelled"]
                    ),

                    dispatchStatuses: getStatusCounts(
                        dispatchStatuses,
                        ["dispatched", "in_transit", "delivered", "failed", "returned"]
                    ),
                },

                recentStockMovements,
            },
        });
    } catch (error) {
        console.error("Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics.",
        });
    }
};

module.exports = {
    getDashboardStats,
};
