
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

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

// Helper: process stock movement safely
const processMovement = async (
    req,
    res,
    movementType
) => {
    const session = await mongoose.startSession();

    try {
        const { product, quantity, reason, reference } = req.body;

        if (!product || !isValidId(product)) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID is required.",
            });
        }

        if (
            quantity === undefined ||
            quantity === null ||
            quantity === "" ||
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero.",
            });
        }

        const movementQuantity = Number(quantity);

        let responseData;

        await session.withTransaction(async () => {
            const existingProduct = await Product.findById(product)
                .session(session);

            if (!existingProduct) {
                const error = new Error("Product not found.");
                error.statusCode = 404;
                throw error;
            }

            if (existingProduct.status !== "active") {
                const error = new Error(
                    "Cannot update stock for an inactive product."
                );
                error.statusCode = 400;
                throw error;
            }
            if (!isValidUnitQuantity(movementQuantity, existingProduct.unit)) {
                const error = new Error(
                    `Invalid quantity for unit '${existingProduct.unit}'. Piece, box, and pack quantities must be whole numbers.`
                );
                error.statusCode = 400;
                throw error;
            }

            let inventory = await Inventory.findOne({
                product,
            }).session(session);

            if (!inventory) {
                inventory = new Inventory({
                    product,
                    quantity: 0,
                    reorderLevel: existingProduct.reorderLevel,
                });
            }

            const previousQuantity = inventory.quantity;
            let newQuantity;

            if (
                movementType === "stock_in" ||
                movementType === "return"
            ) {
                newQuantity = previousQuantity + movementQuantity;
            } else {
                newQuantity = previousQuantity - movementQuantity;

                if (newQuantity < 0) {
                    const error = new Error(
                        "Insufficient stock available."
                    );
                    error.statusCode = 400;
                    throw error;
                }
            }

            inventory.quantity = newQuantity;
            inventory.lastStockUpdated = new Date();

            await inventory.save({ session });

            const [movement] = await StockMovement.create(
                [
                    {
                        product,
                        movementType,
                        quantity: movementQuantity,
                        previousQuantity,
                        newQuantity,
                        reason: reason || "",
                        reference: reference || "",
                        performedBy:
                            req.user?._id || req.user?.id || null,
                    },
                ],
                { session }
            );

            responseData = {
                inventory,
                movement,
            };
        });

        return res.status(201).json({
            success: true,
            message: `${movementType} completed successfully.`,
            data: responseData,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Stock movement error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to process stock movement.",
        });
    } finally {
        await session.endSession();
    }
};

// 1. Stock IN
const stockIn = async (req, res) => {
    return processMovement(req, res, "stock_in");
};

// 2. Stock OUT
const stockOut = async (req, res) => {
    return processMovement(req, res, "stock_out");
};

// 3. Stock adjustment
const adjustStock = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { product, newQuantity, reason, reference } = req.body;

        if (!product || !isValidId(product)) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID is required.",
            });
        }

        if (
            newQuantity === undefined ||
            newQuantity === null ||
            newQuantity === "" ||
            !Number.isFinite(Number(newQuantity)) ||
            Number(newQuantity) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "New quantity must be zero or greater.",
            });
        }

        const targetQuantity = Number(newQuantity);

        let responseData;

        await session.withTransaction(async () => {
            const existingProduct = await Product.findById(product)
                .session(session);

            if (!existingProduct) {
                const error = new Error("Product not found.");
                error.statusCode = 404;
                throw error;
            }

            if (existingProduct.status !== "active") {
                const error = new Error(
                    "Cannot adjust stock for an inactive product."
                );
                error.statusCode = 400;
                throw error;
            }
            if (
                targetQuantity !== 0 &&
                !isValidUnitQuantity(targetQuantity, existingProduct.unit)
            ) {
                const error = new Error(
                    `Invalid quantity for unit '${existingProduct.unit}'. Piece, box, and pack quantities must be whole numbers.`
                );
                error.statusCode = 400;
                throw error;
            }

            let inventory = await Inventory.findOne({
                product,
            }).session(session);

            if (!inventory) {
                inventory = new Inventory({
                    product,
                    quantity: 0,
                    reorderLevel: existingProduct.reorderLevel,
                });
            }

            const previousQuantity = inventory.quantity;
            const difference = Math.abs(
                targetQuantity - previousQuantity
            );

            if (difference === 0) {
                const error = new Error(
                    "New quantity is the same as current quantity."
                );
                error.statusCode = 400;
                throw error;
            }

            inventory.quantity = targetQuantity;
            inventory.lastStockUpdated = new Date();

            await inventory.save({ session });

            const [movement] = await StockMovement.create(
                [
                    {
                        product,
                        movementType: "adjustment",
                        quantity: difference,
                        previousQuantity,
                        newQuantity: targetQuantity,
                        reason: reason || "",
                        reference: reference || "",
                        performedBy:
                            req.user?._id || req.user?.id || null,
                    },
                ],
                { session }
            );

            responseData = {
                inventory,
                movement,
            };
        });

        return res.status(201).json({
            success: true,
            message: "Stock adjusted successfully.",
            data: responseData,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Stock adjustment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to adjust stock.",
        });
    } finally {
        await session.endSession();
    }
};

// 4. Product return
const returnStock = async (req, res) => {
    return processMovement(req, res, "return");
};

// 5. Record damaged stock
const recordDamagedStock = async (req, res) => {
    return processMovement(req, res, "damaged");
};

// 6. Get stock movement history
const getStockMovements = async (req, res) => {
    try {
        const {
            product,
            movementType,
            page = 1,
            limit = 10,
        } = req.query;

        const pageNumber = Math.max(1, parseInt(page, 10) || 1);

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (product) {
            if (!isValidId(product)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID.",
                });
            }

            filter.product = product;
        }

        const allowedTypes = [
            "stock_in",
            "stock_out",
            "adjustment",
            "return",
            "damaged",
        ];

        if (movementType) {
            if (!allowedTypes.includes(movementType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid movement type.",
                });
            }

            filter.movementType = movementType;
        }

        const [movements, total] = await Promise.all([
            StockMovement.find(filter)
                .populate("product", "name sku")
                .populate("performedBy", "name email")
                .sort({ movementDate: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            StockMovement.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: movements.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: movements,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch stock movements.",
        });
    }
};

module.exports = {
    stockIn,
    stockOut,
    adjustStock,
    returnStock,
    recordDamagedStock,
    getStockMovements,
};
