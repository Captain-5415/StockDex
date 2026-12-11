
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
            minlength: [2, "Product name must contain at least 2 characters"],
            maxlength: [100, "Product name cannot exceed 100 characters"],
        },

        sku: {
            type: String,
            required: [true, "SKU is required"],
            unique: true,
            trim: true,
            uppercase: true,
            maxlength: [50, "SKU cannot exceed 50 characters"],
        },

        description: {
            type: String,
            trim: true,
            maxlength: [1000, "Description cannot exceed 1000 characters"],
            default: "",
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: [true, "Product category is required"],
        },

        brand: {
            type: String,
            trim: true,
            default: "",
        },

        unit: {
            type: String,
            enum: ["piece", "kg", "gram", "liter", "meter", "box", "pack"],
            default: "piece",
        },

        costPrice: {
            type: Number,
            required: [true, "Cost price is required"],
            min: [0, "Cost price cannot be negative"],
        },

        sellingPrice: {
            type: Number,
            required: [true, "Selling price is required"],
            min: [0, "Selling price cannot be negative"],
        },

        reorderLevel: {
            type: Number,
            default: 10,
            min: [0, "Reorder level cannot be negative"],
        },

        barcode: {
            type: String,
            trim: true,
            default: "",
        },

        imageUrl: {
            type: String,
            trim: true,
            default: "",
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    {
        timestamps: true,
    }
);

productSchema.index({ name: 1 });
productSchema.index({ category: 1 });

productSchema.index(
    { barcode: 1 },
    {
        unique: true,
        partialFilterExpression: {
            barcode: { $type: "string", $gt: "" }
        }
    }
);

module.exports = mongoose.model("Product", productSchema);
