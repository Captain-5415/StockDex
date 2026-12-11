
const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Supplier name is required"],
            trim: true,
            minlength: [2, "Supplier name must contain at least 2 characters"],
            maxlength: [100, "Supplier name cannot exceed 100 characters"],
        },

        supplierCode: {
            type: String,
            required: [true, "Supplier code is required"],
            unique: true,
            trim: true,
            uppercase: true,
        },

        contactPerson: {
            type: String,
            trim: true,
            default: "",
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },

        phone: {
            type: String,
            trim: true,
            default: "",
        },

        address: {
            street: { type: String, trim: true, default: "" },
            city: { type: String, trim: true, default: "" },
            state: { type: String, trim: true, default: "" },
            country: { type: String, trim: true, default: "" },
            postalCode: { type: String, trim: true, default: "" },
        },

        taxId: {
            type: String,
            trim: true,
            default: "",
        },

        paymentTerms: {
            type: String,
            trim: true,
            default: "",
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 1000,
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

supplierSchema.index({ name: 1 });
supplierSchema.index({ status: 1 });

module.exports = mongoose.model("Supplier", supplierSchema);
