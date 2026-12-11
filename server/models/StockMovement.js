
const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product is required"],
        },

        movementType: {
            type: String,
            enum: [
                "stock_in",
                "stock_out",
                "adjustment",
                "return",
                "damaged",
            ],
            required: [true, "Movement type is required"],
        },

        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [0.01, "Quantity must be greater than zero"],
        },

        previousQuantity: {
            type: Number,
            required: true,
            min: 0,
        },

        newQuantity: {
            type: Number,
            required: true,
            min: 0,
        },

        reference: {
            type: String,
            trim: true,
            default: "",
        },

        reason: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        movementDate: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

stockMovementSchema.index({ product: 1, movementDate: -1 });
stockMovementSchema.index({ movementType: 1, movementDate: -1 });

module.exports = mongoose.model(
    "StockMovement",
    stockMovementSchema
);
