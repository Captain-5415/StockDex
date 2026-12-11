
const PurchaseOrder = require("../models/PurchaseOrder");
const Vendor = require("../models/Vendor");
const Product = require("../models/Product");
const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");
const mongoose = require("mongoose");

// Helpers
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const roundAmount = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

const roundQuantity = (quantity) =>
    Math.round((quantity + Number.EPSILON) * 1000000) / 1000000;

const isValidUnitQuantity = (quantity, unit) => {
    if (!Number.isFinite(quantity) || quantity <= 0) {
        return false;
    }

    const wholeNumberUnits = ["piece", "box", "pack"];

    if (wholeNumberUnits.includes(unit)) {
        return Number.isInteger(quantity);
    }

    return true;
};

// 1. Create purchase order
const createPurchaseOrder = async (req, res) => {
    try {
        const {
            vendor,
            items,
            expectedDeliveryDate,
            notes,
        } = req.body;

        const createdBy = req.user?._id || req.user?.id;

        if (!createdBy || !isValidId(createdBy)) {
            return res.status(401).json({
                success: false,
                message: "Authenticated user not found.",
            });
        }

        if (!vendor || !isValidId(vendor)) {
            return res.status(400).json({
                success: false,
                message: "Valid vendor ID is required.",
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one purchase order item is required.",
            });
        }

        if (
            expectedDeliveryDate !== undefined &&
            expectedDeliveryDate !== null &&
            (
                typeof expectedDeliveryDate !== "string" ||
                expectedDeliveryDate.trim() === "" ||
                Number.isNaN(Date.parse(expectedDeliveryDate))
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid expected delivery date.",
            });
        }

        if (notes !== undefined && typeof notes !== "string") {
            return res.status(400).json({
                success: false,
                message: "Notes must be a string.",
            });
        }

        if (notes && notes.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Notes cannot exceed 500 characters.",
            });
        }

        const vendorRecord = await Vendor.findById(vendor);

        if (!vendorRecord || vendorRecord.status !== "active") {
            return res.status(404).json({
                success: false,
                message: "Active vendor not found.",
            });
        }

        let subtotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;

        const orderItems = [];
        const seenProducts = new Set();

        for (const item of items) {
            if (!item || !item.product || !isValidId(item.product)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID.",
                });
            }

            const productId = item.product.toString();

            if (seenProducts.has(productId)) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate products are not allowed in a purchase order.",
                });
            }

            seenProducts.add(productId);

            const quantity = Number(item.quantity);
            const unitPrice = Number(item.unitPrice);
            const taxRate = Number(item.taxRate ?? 0);
            const discount = Number(item.discount ?? 0);

            if (
                !Number.isFinite(quantity) ||
                !Number.isFinite(unitPrice) ||
                !Number.isFinite(taxRate) ||
                !Number.isFinite(discount) ||
                quantity <= 0 ||
                unitPrice < 0 ||
                taxRate < 0 ||
                taxRate > 100 ||
                discount < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid quantity, price, tax or discount.",
                });
            }

            const product = await Product.findById(item.product);

            if (!product || product.status !== "active") {
                return res.status(404).json({
                    success: false,
                    message: "Active product not found.",
                });
            }

            if (!isValidUnitQuantity(quantity, product.unit)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid quantity for unit '${product.unit}'. This unit requires a whole number.`,
                });
            }

            const itemSubtotal = roundAmount(quantity * unitPrice);

            const itemTax = roundAmount(
                itemSubtotal * taxRate / 100
            );

            if (discount > itemSubtotal) {
                return res.status(400).json({
                    success: false,
                    message: "Item discount cannot exceed its subtotal.",
                });
            }

            const itemTotal = roundAmount(
                itemSubtotal + itemTax - discount
            );

            subtotal += itemSubtotal;
            taxAmount += itemTax;
            discountAmount += discount;

            orderItems.push({
                product: product._id,
                quantity,
                receivedQuantity: 0,
                unitPrice,
                taxRate,
                discount,
                totalPrice: itemTotal,
            });
        }

        subtotal = roundAmount(subtotal);
        taxAmount = roundAmount(taxAmount);
        discountAmount = roundAmount(discountAmount);

        const grandTotal = roundAmount(
            subtotal + taxAmount - discountAmount
        );

        const purchaseOrderNumber =
            `PO-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;

        const purchaseOrder = await PurchaseOrder.create({
            purchaseOrderNumber,
            vendor: vendorRecord._id,
            items: orderItems,
            subtotal,
            taxAmount,
            discountAmount,
            grandTotal,
            expectedDeliveryDate: expectedDeliveryDate || null,
            notes: notes ? notes.trim() : "",
            createdBy,
        });

        return res.status(201).json({
            success: true,
            message: "Purchase order created successfully.",
            data: purchaseOrder,
        });

    } catch (error) {
        console.error("Create Purchase Order Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Purchase order number already exists. Please try again.",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create purchase order.",
        });
    }
};

// 2. Get all purchase orders
const getPurchaseOrders = async (req, res) => {
    try {
        const {
            search,
            status,
            vendor,
            page = 1,
            limit = 10,
        } = req.query;

        const validStatuses = [
            "draft",
            "ordered",
            "partially_received",
            "received",
            "cancelled",
        ];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid purchase order status filter.",
            });
        }

        const pageNumber = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (vendor) {
            if (!isValidId(vendor)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid vendor ID.",
                });
            }

            filter.vendor = vendor;
        }

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.purchaseOrderNumber = {
                $regex: safeSearch,
                $options: "i",
            };
        }

        const [purchaseOrders, total] = await Promise.all([
            PurchaseOrder.find(filter)
                .populate("vendor", "vendorName email phone")
                .populate("items.product", "name sku unit")
                .populate("createdBy", "name email")
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            PurchaseOrder.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: purchaseOrders.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: purchaseOrders,
        });

    } catch (error) {
        console.error("Get Purchase Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch purchase orders.",
        });
    }
};

// 3. Get purchase order by ID
const getPurchaseOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid purchase order ID.",
            });
        }

        const purchaseOrder = await PurchaseOrder.findById(id)
            .populate("vendor", "vendorName email phone address")
            .populate("items.product", "name sku unit costPrice")
            .populate("createdBy", "name email");

        if (!purchaseOrder) {
            return res.status(404).json({
                success: false,
                message: "Purchase order not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: purchaseOrder,
        });

    } catch (error) {
        console.error("Get Purchase Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch purchase order.",
        });
    }
};

// 4. Update purchase order status

const updatePurchaseOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid purchase order ID.",
            });
        }

        if (!["ordered", "cancelled"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be ordered or cancelled.",
            });
        }

        const purchaseOrder = await PurchaseOrder.findById(id);

        if (!purchaseOrder) {
            return res.status(404).json({
                success: false,
                message: "Purchase order not found.",
            });
        }

        const allowedTransitions = {
            draft: ["ordered", "cancelled"],
            ordered: ["cancelled"],
            partially_received: [],
            received: [],
            cancelled: [],
        };

        const allowedNextStatuses =
            allowedTransitions[purchaseOrder.status] || [];

        if (!allowedNextStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change purchase order status from '${purchaseOrder.status}' to '${status}'.`,
            });
        }

        const filter = {
            _id: id,
            status: purchaseOrder.status,
        };

        if (status === "cancelled") {
            filter["items.receivedQuantity"] = 0;
        }

        const updatedOrder = await PurchaseOrder.findOneAndUpdate(
            filter,
            { $set: { status } },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedOrder) {
            return res.status(409).json({
                success: false,
                message: "Purchase order was modified by another operation. Please refresh and try again.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Purchase order status updated successfully.",
            data: updatedOrder,
        });

    } catch (error) {
        console.error("Update Purchase Order Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update purchase order status.",
        });
    }
};


// 5. Receive products and update inventory

const receivePurchaseOrder = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();

        const { id } = req.params;
        const { items } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid purchase order ID.",
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Received items are required.",
            });
        }

        const seenProducts = new Set();

        for (const item of items) {
            if (!item || !item.product || !isValidId(item.product)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID in received items.",
                });
            }

            const productId = item.product.toString();

            if (seenProducts.has(productId)) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate product entries are not allowed.",
                });
            }

            seenProducts.add(productId);

            if (
                item.quantity === undefined ||
                item.quantity === null ||
                item.quantity === "" ||
                !Number.isFinite(Number(item.quantity)) ||
                Number(item.quantity) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Received quantity must be greater than zero.",
                });
            }
        }

        const performedBy = req.user?._id || req.user?.id;

        await session.withTransaction(async () => {
            // Claim the purchase order inside this transaction.
            // This creates a write conflict with concurrent operations
            // trying to update the same purchase order.
            const claimResult = await PurchaseOrder.updateOne(
                {
                    _id: id,
                    status: {
                        $in: ["ordered", "partially_received"],
                    },
                },
                {
                    $set: {
                        updatedAt: new Date(),
                    },
                },
                { session }
            );

            if (claimResult.modifiedCount !== 1) {
                throw new Error("INVALID_ORDER_STATUS");
            }

            const purchaseOrder = await PurchaseOrder.findById(id)
                .session(session);

            if (!purchaseOrder) {
                throw new Error("PURCHASE_ORDER_NOT_FOUND");
            }

            if (
                !["ordered", "partially_received"].includes(
                    purchaseOrder.status
                )
            ) {
                throw new Error("INVALID_ORDER_STATUS");
            }

            for (const receivedItem of items) {
                const orderItem = purchaseOrder.items.find(
                    (item) =>
                        item.product.toString() ===
                        receivedItem.product.toString()
                );

                if (!orderItem) {
                    throw new Error("PRODUCT_NOT_IN_ORDER");
                }

                const receivedQuantity = Number(receivedItem.quantity);

                const product = await Product.findById(
                    orderItem.product
                ).session(session);

                if (!product) {
                    throw new Error("PRODUCT_NOT_FOUND");
                }

                if (!isValidUnitQuantity(receivedQuantity, product.unit)) {
                    throw new Error("INVALID_UNIT_QUANTITY");
                }

                const remainingQuantity = roundQuantity(
                    orderItem.quantity - orderItem.receivedQuantity
                );

                if (receivedQuantity > remainingQuantity + 0.000001) {
                    throw new Error("EXCESS_RECEIVED_QUANTITY");
                }

                let inventory = await Inventory.findOne({
                    product: orderItem.product,
                }).session(session);

                // Inventory.reorderLevel remains authoritative.
                // New inventory records start with reorderLevel 10.
                if (!inventory) {
                    inventory = new Inventory({
                        product: orderItem.product,
                        quantity: 0,
                        reorderLevel: 10,
                    });
                }

                const previousQuantity = inventory.quantity;

                const newQuantity = roundQuantity(
                    previousQuantity + receivedQuantity
                );

                inventory.quantity = newQuantity;
                inventory.lastStockUpdated = new Date();

                await inventory.save({ session });

                await StockMovement.create(
                    [
                        {
                            product: orderItem.product,
                            movementType: "stock_in",
                            quantity: receivedQuantity,
                            previousQuantity,
                            newQuantity,
                            reference: purchaseOrder.purchaseOrderNumber,
                            reason: "Stock received against purchase order",
                            performedBy: performedBy || null,
                        },
                    ],
                    { session }
                );

                orderItem.receivedQuantity = roundQuantity(
                    orderItem.receivedQuantity + receivedQuantity
                );
            }

            const allReceived = purchaseOrder.items.every(
                (item) =>
                    Math.abs(
                        item.quantity - item.receivedQuantity
                    ) <= 0.000001
            );

            const partiallyReceived = purchaseOrder.items.some(
                (item) => item.receivedQuantity > 0
            );

            if (allReceived) {
                purchaseOrder.status = "received";
                purchaseOrder.receivedAt = new Date();
            } else if (partiallyReceived) {
                purchaseOrder.status = "partially_received";
            }

            await purchaseOrder.save({ session });
        });

        const updatedOrder = await PurchaseOrder.findById(id)
            .populate("vendor", "vendorName")
            .populate("items.product", "name sku unit");

        return res.status(200).json({
            success: true,
            message: "Products received and inventory updated successfully.",
            data: updatedOrder,
        });

    } catch (error) {
        console.error("Receive Purchase Order Error:", error);

        const errorMessages = {
            PURCHASE_ORDER_NOT_FOUND: [
                404,
                "Purchase order not found.",
            ],
            INVALID_ORDER_STATUS: [
                409,
                "Purchase order is no longer available for receiving. Refresh and try again.",
            ],
            PRODUCT_NOT_IN_ORDER: [
                400,
                "Received product does not belong to this purchase order.",
            ],
            PRODUCT_NOT_FOUND: [
                404,
                "Product associated with this purchase order was not found.",
            ],
            INVALID_UNIT_QUANTITY: [
                400,
                "Received quantity must be a whole number for this product unit.",
            ],
            EXCESS_RECEIVED_QUANTITY: [
                400,
                "Received quantity exceeds the remaining order quantity.",
            ],
        };

        const knownError = errorMessages[error.message];

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(knownError ? knownError[0] : 500).json({
            success: false,
            message: knownError
                ? knownError[1]
                : "Failed to receive purchase order.",
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


module.exports = {
    createPurchaseOrder,
    getPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderStatus,
    receivePurchaseOrder,
};
