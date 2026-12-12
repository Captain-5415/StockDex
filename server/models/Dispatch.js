
const mongoose = require("mongoose");

const dispatchItemSchema = new mongoose.Schema({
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
});

const dispatchSchema = new mongoose.Schema(
    {
        dispatchNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        salesOrder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SalesOrder",
            required: true,
        },

        customerName: {
            type: String,
            required: true,
            trim: true,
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
            type: [dispatchItemSchema],
            required: true,
            validate: {
                validator: (items) => items.length > 0,
                message: "A dispatch must contain at least one product.",
            },
        },

        totalItems: {
            type: Number,
            required: true,
            min: 0,
        },

        courierCompany: {
            type: String,
            trim: true,
            default: "",
        },

        trackingNumber: {
            type: String,
            trim: true,
            default: "",
        },

        vehicleNumber: {
            type: String,
            trim: true,
            default: "",
        },

        dispatchDate: {
            type: Date,
            default: Date.now,
        },

        expectedDeliveryDate: {
            type: Date,
            default: null,
        },

        deliveredAt: {
            type: Date,
            default: null,
        },

        inventoryReturnedAt: {
            type: Date,
            default: null,
        },

        status: {
            type: String,
            enum: [
                "dispatched",
                "in_transit",
                "delivered",
                "failed",
                "returned",
            ],
            default: "dispatched",
        },

        deliveryAddress: {
            type: String,
            trim: true,
            default: "",
        },

        deliveryNotes: {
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

dispatchSchema.index({ salesOrder: 1, createdAt: -1 });
dispatchSchema.index({ status: 1, dispatchDate: -1 });
dispatchSchema.index({ trackingNumber: 1 });

module.exports = mongoose.model("Dispatch", dispatchSchema);
