
const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
    {
        vendorName: {
            type: String,
            required: [true, "Vendor name is required"],
            trim: true,
            minlength: [2, "Vendor name must contain at least 2 characters"],
            maxlength: [100, "Vendor name cannot exceed 100 characters"],
        },

        contactPerson: {
            type: String,
            trim: true,
            maxlength: [100, "Contact person cannot exceed 100 characters"],
            default: "",
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            maxlength: [100, "Email cannot exceed 100 characters"],
            default: "",
        },

        phone: {
            type: String,
            required: [true, "Vendor phone number is required"],
            trim: true,
            maxlength: [20, "Phone number cannot exceed 20 characters"],
        },

        alternatePhone: {
            type: String,
            trim: true,
            maxlength: [20, "Alternate phone cannot exceed 20 characters"],
            default: "",
        },

        address: {
            type: String,
            trim: true,
            maxlength: [300, "Address cannot exceed 300 characters"],
            default: "",
        },

        city: {
            type: String,
            trim: true,
            maxlength: [50, "City cannot exceed 50 characters"],
            default: "",
        },

        state: {
            type: String,
            trim: true,
            maxlength: [50, "State cannot exceed 50 characters"],
            default: "",
        },

        country: {
            type: String,
            trim: true,
            maxlength: [50, "Country cannot exceed 50 characters"],
            default: "India",
        },

        pincode: {
            type: String,
            trim: true,
            maxlength: [10, "Pincode cannot exceed 10 characters"],
            default: "",
        },

        gstNumber: {
            type: String,
            trim: true,
            uppercase: true,
            maxlength: [15, "GST number cannot exceed 15 characters"],
            default: "",
        },

        paymentTerms: {
            type: String,
            trim: true,
            maxlength: [100, "Payment terms cannot exceed 100 characters"],
            default: "Net 30",
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },

        notes: {
            type: String,
            trim: true,
            maxlength: [500, "Notes cannot exceed 500 characters"],
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Vendor", vendorSchema);
