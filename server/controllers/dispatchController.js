
const mongoose = require("mongoose");

const Dispatch = require("../models/Dispatch");
const SalesOrder = require("../models/SalesOrder");
const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// 1. CREATE DISPATCH
const createDispatch = async (req, res) => {
    let session;

    try {
        const {
            salesOrder,
            items,
            courierCompany,
            trackingNumber,
            vehicleNumber,
            expectedDeliveryDate,
            deliveryAddress,
            deliveryNotes,
            reason,
        } = req.body;

        const createdBy = req.user?._id || req.user?.id;

        if (!createdBy) {
            return res.status(401).json({
                success: false,
                message: "User authentication required.",
            });
        }

        if (!isValidId(salesOrder)) {
            return res.status(400).json({
                success: false,
                message: "Valid sales order ID is required.",
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one dispatch item is required.",
            });
        }

        const usedProducts = new Set();
        const normalizedItems = [];
        let totalItems = 0;

        for (const item of items) {
            const { product, quantity } = item;

            if (!isValidId(product)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID.",
                });
            }

            if (usedProducts.has(product.toString())) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate products are not allowed in one dispatch.",
                });
            }

            usedProducts.add(product.toString());

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Dispatch quantity must be a positive integer.",
                });
            }

            normalizedItems.push({ product, quantity });
            totalItems += quantity;
        }

        session = await mongoose.startSession();

        let createdDispatchId;

        await session.withTransaction(async () => {
            const order = await SalesOrder.findById(salesOrder).session(session);

            if (!order) {
                const error = new Error("Sales order not found.");
                error.statusCode = 404;
                throw error;
            }

            if (!["confirmed", "partially_dispatched"].includes(order.status)) {
                const error = new Error(
                    "Only confirmed or partially dispatched orders can be dispatched."
                );
                error.statusCode = 400;
                throw error;
            }

            for (const dispatchItem of normalizedItems) {
                const { product, quantity } = dispatchItem;

                const orderItem = order.items.find(
                    (item) => item.product.toString() === product.toString()
                );

                if (!orderItem) {
                    const error = new Error(
                        "Product does not belong to this sales order."
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const outstandingQuantity =
                    orderItem.quantity - orderItem.dispatchedQuantity;

                if (quantity > outstandingQuantity) {
                    const error = new Error(
                        `Cannot dispatch ${quantity} units. Only ${outstandingQuantity} units remain.`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                // Deduct inventory only when sufficient stock is available.
                const inventoryBefore = await Inventory.findOneAndUpdate(
                    {
                        product,
                        quantity: { $gte: quantity },
                    },
                    {
                        $inc: { quantity: -quantity },
                        $set: { lastStockUpdated: new Date() },
                    },
                    {
                        new: false,
                        session,
                    }
                );

                if (!inventoryBefore) {
                    const error = new Error(
                        "Insufficient inventory or inventory record not found."
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const previousQuantity = inventoryBefore.quantity;
                const newQuantity = previousQuantity - quantity;

                // Record inventory movement.
                await StockMovement.create(
                    [
                        {
                            product,
                            movementType: "stock_out",
                            quantity,
                            previousQuantity,
                            newQuantity,
                            reference: order.salesOrderNumber,
                            reason:
                                reason || "Stock dispatched against sales order",
                            performedBy: createdBy,
                        },
                    ],
                    { session }
                );

                // Update dispatched quantity on the Sales Order.
                orderItem.dispatchedQuantity += quantity;
            }

            const allDispatched = order.items.every(
                (item) => item.dispatchedQuantity === item.quantity
            );

            const hasDispatch = order.items.some(
                (item) => item.dispatchedQuantity > 0
            );

            order.status = allDispatched
                ? "dispatched"
                : hasDispatch
                    ? "partially_dispatched"
                    : "confirmed";

            if (allDispatched) {
                order.dispatchedAt = new Date();
            }

            await order.save({ session });

            // Create a separate Dispatch record.
            const dispatchNumber =
                `DSP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

            const [newDispatch] = await Dispatch.create(
                [
                    {
                        dispatchNumber,
                        salesOrder: order._id,
                        customerName: order.customerName,
                        customerPhone: order.customerPhone,
                        customerAddress: order.customerAddress,
                        items: normalizedItems,
                        totalItems,
                        courierCompany,
                        trackingNumber,
                        vehicleNumber,
                        expectedDeliveryDate,
                        deliveryAddress:
                            deliveryAddress || order.customerAddress,
                        deliveryNotes,
                        createdBy,
                    },
                ],
                { session }
            );

            createdDispatchId = newDispatch._id;
        });

        const populatedDispatch = await Dispatch.findById(createdDispatchId)
            .populate("salesOrder", "salesOrderNumber customerName status")
            .populate("items.product", "name sku brand unit")
            .populate("createdBy", "name email");

        return res.status(201).json({
            success: true,
            message: "Dispatch created and inventory updated successfully.",
            data: populatedDispatch,
        });
    } catch (error) {
        console.error("Create dispatch error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to create dispatch.",
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// 2. GET ALL DISPATCHES
const getDispatches = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;
        const filter = {};

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.salesOrder && isValidId(req.query.salesOrder)) {
            filter.salesOrder = req.query.salesOrder;
        }

        if (req.query.search) {
            const search = req.query.search.trim();

            filter.$or = [
                { dispatchNumber: { $regex: search, $options: "i" } },
                { customerName: { $regex: search, $options: "i" } },
                { trackingNumber: { $regex: search, $options: "i" } },
                { courierCompany: { $regex: search, $options: "i" } },
            ];
        }

        const [dispatches, total] = await Promise.all([
            Dispatch.find(filter)
                .populate("salesOrder", "salesOrderNumber status")
                .populate("items.product", "name sku brand unit")
                .populate("createdBy", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Dispatch.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: dispatches.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            data: dispatches,
        });
    } catch (error) {
        console.error("Get dispatches error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dispatches.",
            error: error.message,
        });
    }
};

// 3. GET DISPATCH BY ID
const getDispatchById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid dispatch ID.",
            });
        }

        const dispatch = await Dispatch.findById(id)
            .populate("salesOrder", "salesOrderNumber customerName status")
            .populate("items.product", "name sku brand unit")
            .populate("createdBy", "name email");

        if (!dispatch) {
            return res.status(404).json({
                success: false,
                message: "Dispatch not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: dispatch,
        });
    } catch (error) {
        console.error("Get dispatch error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dispatch.",
            error: error.message,
        });
    }
};

// 4. UPDATE DELIVERY STATUS
const updateDispatchStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid dispatch ID.",
            });
        }

        const allowedTransitions = {
            dispatched: ["in_transit", "delivered", "failed"],
            in_transit: ["delivered", "failed", "returned"],
            failed: ["in_transit", "returned"],
            delivered: [],
            returned: [],
        };

        const dispatch = await Dispatch.findById(id);

        if (!dispatch) {
            return res.status(404).json({
                success: false,
                message: "Dispatch not found.",
            });
        }

        if (!allowedTransitions[dispatch.status]?.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change dispatch status from ${dispatch.status} to ${status}.`,
            });
        }

        dispatch.status = status;

        if (status === "delivered") {
            dispatch.deliveredAt = new Date();
        }

        await dispatch.save();

        return res.status(200).json({
            success: true,
            message: "Dispatch status updated successfully.",
            data: dispatch,
        });
    } catch (error) {
        console.error("Update dispatch status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update dispatch status.",
            error: error.message,
        });
    }
};

module.exports = {
    createDispatch,
    getDispatches,
    getDispatchById,
    updateDispatchStatus,
};
