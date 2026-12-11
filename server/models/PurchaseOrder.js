
const mongoose = require("mongoose");

const purchaseOrderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: [true, "Product is required"],
    },

    quantity: {
        type: Number,
        required: [true, "Quantity is required"],
        min: [0.01, "Quantity must be greater than zero"],
        validate: {
            validator: function (value) {
                return (
                    this.receivedQuantity === undefined ||
                    this.receivedQuantity <= value
                );
            },
            message: "Received quantity cannot exceed ordered quantity.",
        },
    },

    receivedQuantity: {
        type: Number,
        default: 0,
        min: [0, "Received quantity cannot be negative"],
        validate: {
            validator: function (value) {
                return value <= this.quantity;
            },
            message: "Received quantity cannot exceed ordered quantity.",
        },
    },

    unitPrice: {
        type: Number,
        required: [true, "Unit price is required"],
        min: [0, "Unit price cannot be negative"],
    },

    taxRate: {
        type: Number,
        default: 0,
        min: [0, "Tax rate cannot be negative"],
        max: [100, "Tax rate cannot exceed 100"],
    },

    discount: {
        type: Number,
        default: 0,
        min: [0, "Discount cannot be negative"],
        validate: {
            validator: function (value) {
                const itemSubtotal = this.quantity * this.unitPrice;
                return value <= itemSubtotal;
            },
            message: "Discount cannot exceed item subtotal.",
        },
    },

    totalPrice: {
        type: Number,
        required: [true, "Total price is required"],
        min: [0, "Total price cannot be negative"],
    },
});

const purchaseOrderSchema = new mongoose.Schema(
    {
        purchaseOrderNumber: {
            type: String,
            required: [true, "Purchase order number is required"],
            unique: true,
            trim: true,
        },

        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vendor",
            required: [true, "Vendor is required"],
        },

        items: {
            type: [purchaseOrderItemSchema],
            required: true,
            validate: {
                validator: (items) =>
                    Array.isArray(items) && items.length > 0,
                message: "Purchase order must contain at least one item",
            },
        },

        subtotal: {
            type: Number,
            required: true,
            min: [0, "Subtotal cannot be negative"],
        },

        taxAmount: {
            type: Number,
            default: 0,
            min: [0, "Tax amount cannot be negative"],
        },

        discountAmount: {
            type: Number,
            default: 0,
            min: [0, "Discount amount cannot be negative"],
        },

        grandTotal: {
            type: Number,
            required: true,
            min: [0, "Grand total cannot be negative"],
        },

        status: {
            type: String,
            enum: [
                "draft",
                "ordered",
                "partially_received",
                "received",
                "cancelled",
            ],
            default: "draft",
        },

        orderDate: {
            type: Date,
            default: Date.now,
        },

        expectedDeliveryDate: {
            type: Date,
            default: null,
        },

        receivedAt: {
            type: Date,
            default: null,
        },

        notes: {
            type: String,
            trim: true,
            maxlength: [500, "Notes cannot exceed 500 characters"],
            default: "",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
purchaseOrderSchema.index({ vendor: 1, createdAt: -1 });
purchaseOrderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model(
    "PurchaseOrder",
    purchaseOrderSchema
);
