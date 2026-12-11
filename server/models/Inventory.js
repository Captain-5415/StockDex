
const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product is required"],
            unique: true,
        },

        quantity: {
            type: Number,
            required: true,
            default: 0,
            min: [0, "Quantity cannot be negative"],
        },

        reorderLevel: {
            type: Number,
            default: 10,
            min: [0, "Reorder level cannot be negative"],
        },

        lastStockUpdated: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

inventorySchema.index({ quantity: 1 });

module.exports = mongoose.model("Inventory", inventorySchema);
