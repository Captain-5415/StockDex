
const mongoose = require("mongoose");

const SalesOrder = require("../models/SalesOrder");
const Product = require("../models/Product");


const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const roundAmount = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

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

// 1. CREATE SALES ORDER
const createSalesOrder = async (req, res) => {
    try {
        const {
            customerName,
            customerEmail,
            customerPhone,
            customerAddress,
            items,
            expectedDeliveryDate,
            notes,
        } = req.body;

        const createdBy = req.user?._id || req.user?.id;

        if (!createdBy) {
            return res.status(401).json({
                success: false,
                message: "User authentication required.",
            });
        }

        if (!customerName || customerName.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Valid customer name is required.",
            });
        }

        if (!customerPhone || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Customer phone and at least one product are required.",
            });
        }

        const orderItems = [];
        const usedProducts = new Set();

        let subtotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;

        for (const item of items) {
            const { product, quantity, taxRate = 0, discount = 0 } = item;

            if (!isValidId(product)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID.",
                });
            }

            if (usedProducts.has(product.toString())) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate products are not allowed in one sales order.",
                });
            }


            usedProducts.add(product.toString());

            // Fetch product before validating its unit.
            const productData = await Product.findById(product);

            if (!productData || productData.status !== "active") {
                return res.status(404).json({
                    success: false,
                    message: "Product not found or inactive.",
                });
            }

            if (!isValidUnitQuantity(quantity, productData.unit)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid quantity for unit '${productData.unit}'. Piece, box, and pack quantities must be whole numbers; measurement units may use decimals.`,
                });
            }

            if (
                !Number.isFinite(taxRate) ||
                taxRate < 0 ||
                taxRate > 100 ||
                !Number.isFinite(discount) ||
                discount < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid tax rate or discount.",
                });
            }

            // Always use the product's stored selling price.
            const unitPrice = productData.sellingPrice;

            const itemSubtotal = roundAmount(unitPrice * quantity);

            if (discount > itemSubtotal) {
                return res.status(400).json({
                    success: false,
                    message: "Discount cannot exceed the item subtotal.",
                });
            }

            const taxableAmount = roundAmount(itemSubtotal - discount);
            const itemTax = roundAmount(taxableAmount * taxRate / 100);
            const itemTotal = roundAmount(taxableAmount + itemTax);

            subtotal += itemSubtotal;
            discountAmount += discount;
            taxAmount += itemTax;

            orderItems.push({
                product,
                quantity,
                dispatchedQuantity: 0,
                unitPrice,
                taxRate,
                discount,
                totalPrice: itemTotal,
            });
        }

        subtotal = roundAmount(subtotal);
        discountAmount = roundAmount(discountAmount);
        taxAmount = roundAmount(taxAmount);

        const grandTotal = roundAmount(
            subtotal - discountAmount + taxAmount
        );

        const salesOrderNumber =
            `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const salesOrder = await SalesOrder.create({
            salesOrderNumber,
            customerName: customerName.trim(),
            customerEmail,
            customerPhone,
            customerAddress,
            items: orderItems,
            subtotal,
            taxAmount,
            discountAmount,
            grandTotal,
            expectedDeliveryDate,
            notes,
            createdBy,
        });

        return res.status(201).json({
            success: true,
            message: "Sales order created successfully.",
            data: salesOrder,
        });
    } catch (error) {
        console.error("Create sales order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create sales order.",
            error: error.message,
        });
    }
};

// 2. GET ALL SALES ORDERS
const getSalesOrders = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.search) {
            const search = req.query.search.trim();

            filter.$or = [
                { salesOrderNumber: { $regex: search, $options: "i" } },
                { customerName: { $regex: search, $options: "i" } },
                { customerEmail: { $regex: search, $options: "i" } },
                { customerPhone: { $regex: search, $options: "i" } },
            ];
        }

        const [orders, total] = await Promise.all([
            SalesOrder.find(filter)
                .populate("items.product", "name sku brand unit sellingPrice")
                .populate("createdBy", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            SalesOrder.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: orders.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            data: orders,
        });
    } catch (error) {
        console.error("Get sales orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch sales orders.",
            error: error.message,
        });
    }
};

// 3. GET SALES ORDER BY ID
const getSalesOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sales order ID.",
            });
        }

        const order = await SalesOrder.findById(id)
            .populate("items.product", "name sku brand unit sellingPrice")
            .populate("createdBy", "name email");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Sales order not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        console.error("Get sales order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch sales order.",
            error: error.message,
        });
    }
};

// 4. UPDATE SALES ORDER STATUS
const updateSalesOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sales order ID.",
            });
        }

        if (!["confirmed", "cancelled"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Only confirmed or cancelled status is allowed.",
            });
        }

        const order = await SalesOrder.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Sales order not found.",
            });
        }

        if (["dispatched", "cancelled"].includes(order.status)) {
            return res.status(400).json({
                success: false,
                message: "This sales order can no longer be modified.",
            });
        }

        if (status === "confirmed" && order.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft orders can be confirmed.",
            });
        }

        if (status === "cancelled") {
            const hasDispatch = order.items.some(
                (item) => item.dispatchedQuantity > 0
            );

            if (hasDispatch) {
                return res.status(400).json({
                    success: false,
                    message: "Orders with dispatched products cannot be cancelled.",
                });
            }
        }

        order.status = status;
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Sales order status updated successfully.",
            data: order,
        });
    } catch (error) {
        console.error("Update sales order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update sales order status.",
            error: error.message,
        });
    }
};


module.exports = {
    createSalesOrder,
    getSalesOrders,
    getSalesOrderById,
    updateSalesOrderStatus,
};
