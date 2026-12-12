
const Product = require("../models/Product");
const Category = require("../models/Category");
const mongoose = require("mongoose");

const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");
const PurchaseOrder = require("../models/PurchaseOrder");
const SalesOrder = require("../models/SalesOrder");
const Dispatch = require("../models/Dispatch");

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper: escape special regex characters
const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Helper: handle duplicate key errors
const handleDuplicateError = (error, res) => {
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];

        return res.status(409).json({
            success: false,
            message: field === "barcode"
                ? "Barcode already exists."
                : "Product SKU already exists.",
        });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }

    return res.status(500).json({
        success: false,
        message: "Something went wrong.",
    });
};

// 1. Create product

const createProduct = async (req, res) => {
    let session;

    try {
        const {
            name,
            sku,
            description,
            category,
            brand,
            unit,
            costPrice,
            sellingPrice,
            reorderLevel,
            barcode,
            imageUrl,
            status,
        } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Product name is required.",
            });
        }

        if (!sku || typeof sku !== "string" || !sku.trim()) {
            return res.status(400).json({
                success: false,
                message: "Product SKU is required.",
            });
        }

        if (!category || !isValidId(category)) {
            return res.status(400).json({
                success: false,
                message: "Valid category ID is required.",
            });
        }

        if (
            costPrice === undefined ||
            costPrice === null ||
            costPrice === "" ||
            !Number.isFinite(Number(costPrice)) ||
            sellingPrice === undefined ||
            sellingPrice === null ||
            sellingPrice === "" ||
            !Number.isFinite(Number(sellingPrice))
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid cost price and selling price are required.",
            });
        }

        const existingCategory = await Category.findById(category);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        if (existingCategory.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Cannot add products to an inactive category.",
            });
        }

        session = await mongoose.startSession();

        let createdProduct;

        await session.withTransaction(async () => {
            const [product] = await Product.create(
                [
                    {
                        name,
                        sku,
                        description,
                        category,
                        brand,
                        unit,
                        costPrice,
                        sellingPrice,
                        reorderLevel,
                        barcode,
                        imageUrl,
                        status,
                    },
                ],
                { session }
            );

            await Inventory.findOneAndUpdate(
                { product: product._id },
                {
                    $setOnInsert: {
                        quantity: 0,
                        reorderLevel: product.reorderLevel,
                    },
                },
                {
                    upsert: true,
                    new: true,
                    setDefaultsOnInsert: true,
                    session,
                }
            );

            createdProduct = product;
        });

        await createdProduct.populate("category", "name");

        return res.status(201).json({
            success: true,
            message: "Product created successfully.",
            data: createdProduct,
        });
    } catch (error) {
        return handleDuplicateError(error, res);
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};




// 2. Get all products (search, filter, pagination)
const getProducts = async (req, res) => {
    try {
        const {
            search,
            category,
            status,
            page = 1,
            limit = 10,
        } = req.query;

        const pageNumber = Math.max(1, parseInt(page, 10) || 1);

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (category) {
            if (!isValidId(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID.",
                });
            }

            filter.category = category;
        }

        if (status) {
            if (!["active", "inactive"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product status.",
                });
            }

            filter.status = status;
        }

        if (search && search.trim()) {
            const searchRegex = {
                $regex: escapeRegex(search.trim()),
                $options: "i",
            };

            filter.$or = [
                { name: searchRegex },
                { sku: searchRegex },
                { brand: searchRegex },
                { barcode: searchRegex },
            ];
        }

        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate("category", "name")
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            Product.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: products.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: products,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch products.",
        });
    }
};

// 3. Get product by ID
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        const product = await Product.findById(id)
            .populate("category", "name");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch product.",
        });
    }
};

// 4. Update product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        const allowedFields = [
            "name",
            "sku",
            "description",
            "category",
            "brand",
            "unit",
            "costPrice",
            "sellingPrice",
            "reorderLevel",
            "barcode",
            "imageUrl",
            "status",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update.",
            });
        }

        if (updates.name !== undefined) {
            if (
                typeof updates.name !== "string" ||
                !updates.name.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Product name cannot be empty.",
                });
            }

            updates.name = updates.name.trim();
        }

        if (updates.sku !== undefined) {
            if (
                typeof updates.sku !== "string" ||
                !updates.sku.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Product SKU cannot be empty.",
                });
            }

            updates.sku = updates.sku.trim().toUpperCase();
        }

        if (updates.category !== undefined) {
            if (!isValidId(updates.category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID.",
                });
            }

            const categoryExists = await Category.findById(
                updates.category
            );

            if (!categoryExists) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found.",
                });
            }

            if (categoryExists.status !== "active") {
                return res.status(400).json({
                    success: false,
                    message: "Cannot assign an inactive category.",
                });
            }
        }

        if (
            updates.status !== undefined &&
            !["active", "inactive"].includes(updates.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product status.",
            });
        }

        const product = await Product.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true,
            }
        ).populate("category", "name");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }
        // Synchronize reorder level with inventory
        if (updates.reorderLevel !== undefined) {
            await Inventory.findOneAndUpdate(
                { product: product._id },
                { $set: { reorderLevel: updates.reorderLevel } }
            );
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            data: product,
        });
    } catch (error) {
        return handleDuplicateError(error, res);
    }
};

// 5. Delete product
// 5. Delete product safely
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        // Check whether this product is referenced by other modules.
        const [
            inventoryExists,
            movementExists,
            purchaseOrderExists,
            salesOrderExists,
            dispatchExists,
        ] = await Promise.all([
            Inventory.exists({ product: id }),
            StockMovement.exists({ product: id }),
            PurchaseOrder.exists({ "items.product": id }),
            SalesOrder.exists({ "items.product": id }),
            Dispatch.exists({ "items.product": id }),
        ]);

        const hasReferences = [
            inventoryExists,
            movementExists,
            purchaseOrderExists,
            salesOrderExists,
            dispatchExists,
        ].some(Boolean);

        if (hasReferences) {
            product.status = "inactive";
            await product.save();

            return res.status(200).json({
                success: true,
                message:
                    "Product has transaction history and was marked inactive instead of permanently deleted.",
                data: product,
            });
        }

        await Product.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully.",
        });
    } catch (error) {
        console.error("Delete product error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete product.",
        });
    }
};

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
};
