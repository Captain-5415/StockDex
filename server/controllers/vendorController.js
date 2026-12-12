
const Vendor = require("../models/Vendor");
const mongoose = require("mongoose");

const PurchaseOrder = require("../models/PurchaseOrder");

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// 1. Create vendor
const createVendor = async (req, res) => {
    try {
        const {
            vendorName,
            contactPerson,
            email,
            phone,
            alternatePhone,
            address,
            city,
            state,
            country,
            pincode,
            gstNumber,
            paymentTerms,
            notes,
        } = req.body;

        if (
            typeof vendorName !== "string" ||
            !vendorName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Vendor name is required.",
            });
        }

        if (
            typeof phone !== "string" ||
            !phone.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Vendor phone number is required.",
            });
        }

        const vendor = await Vendor.create({
            vendorName: vendorName.trim(),
            contactPerson,
            email,
            phone: phone.trim(),
            alternatePhone,
            address,
            city,
            state,
            country,
            pincode,
            gstNumber,
            paymentTerms,
            notes,
        });

        return res.status(201).json({
            success: true,
            message: "Vendor created successfully.",
            data: vendor,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create vendor.",
        });
    }
};

// 2. Get all vendors
const getVendors = async (req, res) => {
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
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { vendorName: { $regex: safeSearch, $options: "i" } },
                { contactPerson: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
                { phone: { $regex: safeSearch, $options: "i" } },
                { gstNumber: { $regex: safeSearch, $options: "i" } },
            ];
        }

        const [vendors, total] = await Promise.all([
            Vendor.find(filter)
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            Vendor.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: vendors.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: vendors,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch vendors.",
        });
    }
};

// 3. Get vendor by ID
const getVendorById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vendor ID.",
            });
        }

        const vendor = await Vendor.findById(id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: vendor,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch vendor.",
        });
    }
};

// 4. Update vendor
const updateVendor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vendor ID.",
            });
        }

        const allowedFields = [
            "vendorName",
            "contactPerson",
            "email",
            "phone",
            "alternatePhone",
            "address",
            "city",
            "state",
            "country",
            "pincode",
            "gstNumber",
            "paymentTerms",
            "status",
            "notes",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.vendorName !== undefined) {
            if (
                typeof updates.vendorName !== "string" ||
                !updates.vendorName.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Vendor name cannot be empty.",
                });
            }

            updates.vendorName = updates.vendorName.trim();
        }

        if (updates.phone !== undefined) {
            if (
                typeof updates.phone !== "string" ||
                !updates.phone.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Vendor phone number cannot be empty.",
                });
            }

            updates.phone = updates.phone.trim();
        }

        if (
            updates.status !== undefined &&
            !["active", "inactive"].includes(updates.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid vendor status.",
            });
        }

        if (updates.email !== undefined) {
            if (typeof updates.email !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid vendor email.",
                });
            }

            updates.email = updates.email.trim().toLowerCase();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update.",
            });
        }

        const vendor = await Vendor.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Vendor updated successfully.",
            data: vendor,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update vendor.",
        });
    }
};

// 5. Delete vendor
// 5. Delete vendor safely
const deleteVendor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vendor ID.",
            });
        }

        const vendor = await Vendor.findById(id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
        }

        // Preserve vendors linked to purchase orders.
        const purchaseOrderExists = await PurchaseOrder.exists({
            vendor: id,
        });

        if (purchaseOrderExists) {
            vendor.status = "inactive";
            await vendor.save();

            return res.status(200).json({
                success: true,
                message:
                    "Vendor has purchase order history and was marked inactive instead of permanently deleted.",
                data: vendor,
            });
        }

        await Vendor.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Vendor deleted successfully.",
        });
    } catch (error) {
        console.error("Delete vendor error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete vendor.",
        });
    }
};

module.exports = {
    createVendor,
    getVendors,
    getVendorById,
    updateVendor,
    deleteVendor,
};
