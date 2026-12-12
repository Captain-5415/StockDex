
const mongoose = require("mongoose");

const salesOrderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
    },

    quantity: {
        type: Number,
        required: true,
        min: 0,
    },

    dispatchedQuantity: {
        type: Number,
        default: 0,
        min: 0,
    },

    unitPrice: {
        type: Number,
        required: true,
        min: 0,
    },

    taxRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },

    discount: {
        type: Number,
        default: 0,
        min: 0,
    },

    totalPrice: {
        type: Number,
        required: true,
        min: 0,
    },
});

const salesOrderSchema = new mongoose.Schema(
    {
        salesOrderNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        customerName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },

        customerEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },

        customerPhone: {
            type: String,
            required: true,
            trim: true,
        },

        customerAddress: {
            type: String,
            trim: true,
            default: "",
        },

        items: {
            type: [salesOrderItemSchema],
            required: true,
            validate: {
                validator: (items) => items.length > 0,
                message: "A sales order must contain at least one product.",
            },
        },

        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },

        taxAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        discountAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        grandTotal: {
            type: Number,
            required: true,
            min: 0,
        },

        status: {
            type: String,
            enum: [
                "draft",
                "confirmed",
                "partially_dispatched",
                "dispatched",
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

        dispatchedAt: {
            type: Date,
            default: null,
        },

        notes: {
            type: String,
            trim: true,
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

salesOrderSchema.index({ customerName: 1, createdAt: -1 });
salesOrderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("SalesOrder", salesOrderSchema);
