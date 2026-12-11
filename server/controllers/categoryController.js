
const Category = require("../models/Category");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// 1. Create category
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required.",
            });
        }

        const category = await Category.create({
            name: name.trim(),
            description: description || "",
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            data: category,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category already exists.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create category.",
        });
    }
};

// 2. Get all categories
const getCategories = async (req, res) => {
    try {
        const {
            search,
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

        if (status && ["active", "inactive"].includes(status)) {
            filter.status = status;
        }

        if (search && search.trim()) {
            filter.name = {
                $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
            };
        }

        const [categories, total] = await Promise.all([
            Category.find(filter)
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            Category.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: categories.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: categories,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch categories.",
        });
    }
};

// 3. Get category by ID
const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch category.",
        });
    }
};

// 4. Update category
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const allowedFields = ["name", "description", "status"];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.name !== undefined) {
            if (
                typeof updates.name !== "string" ||
                !updates.name.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Category name cannot be empty.",
                });
            }

            updates.name = updates.name.trim();
        }

        if (
            updates.status !== undefined &&
            !["active", "inactive"].includes(updates.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category status.",
            });
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update.",
            });
        }

        const category = await Category.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            data: category,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category name already exists.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update category.",
        });
    }
};

// 5. Delete category
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        // Prevent deletion if products reference this category
        const linkedProducts = await Product.countDocuments({
            category: id,
        });

        if (linkedProducts > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete category because products are linked to it.",
                linkedProducts,
            });
        }

        await Category.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete category.",
        });
    }
};

module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
};
