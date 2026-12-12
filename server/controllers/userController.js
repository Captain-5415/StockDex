
const User = require("../models/User");
const mongoose = require("mongoose");

// Validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Remove password fields from user responses
const sanitizeUser = (user) => {
    const userObject = user.toObject
        ? user.toObject()
        : { ...user };

    delete userObject.password;

    return userObject;
};

// 1. Get all users with search, filters and pagination
const getUsers = async (req, res) => {
    try {
        const {
            search,
            role,
            approvalStatus,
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

        if (role && ["admin", "manager", "staff"].includes(role)) {
            filter.role = role;
        }

        if (
            approvalStatus &&
            ["pending", "approved", "rejected"].includes(approvalStatus)
        ) {
            filter.approvalStatus = approvalStatus;
        }

        if (
            status &&
            ["active", "inactive", "suspended"].includes(status)
        ) {
            filter.status = status;
        }

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
                { phone: { $regex: safeSearch, $options: "i" } },
            ];
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            User.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: users.length,
            total,
            page: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            data: users,
        });
    } catch (error) {
        console.error("Get users error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users.",
        });
    }
};

// 2. Get user by ID
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        const user = await User.findById(id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch user.",
        });
    }
};

// 3. Approve registration
const approveUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own approval status.",
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (user.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending registrations can be approved.",
            });
        }

        user.approvalStatus = "approved";
        await user.save();

        return res.status(200).json({
            success: true,
            message: "User registration approved successfully.",
            data: sanitizeUser(user),
        });
    } catch (error) {
        console.error("Approve user error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to approve user.",
        });
    }
};

// 4. Reject registration
const rejectUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own approval status.",
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (user.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending registrations can be rejected.",
            });
        }

        user.approvalStatus = "rejected";
        await user.save();

        return res.status(200).json({
            success: true,
            message: "User registration rejected successfully.",
            data: sanitizeUser(user),
        });
    } catch (error) {
        console.error("Reject user error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject user.",
        });
    }
};

// 5. Update account status
const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (!["active", "inactive", "suspended"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account status.",
            });
        }

        if (id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own account status.",
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (
            user.role === "admin" &&
            status !== "active"
        ) {
            const activeAdminCount = await User.countDocuments({
                role: "admin",
                status: "active",
            });

            if (activeAdminCount <= 1) {
                return res.status(400).json({
                    success: false,
                    message: "The last active Admin account cannot be deactivated or suspended.",
                });
            }
        }

        user.status = status;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "User account status updated successfully.",
            data: sanitizeUser(user),
        });
    } catch (error) {
        console.error("Update user status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update user status.",
        });
    }
};

// 6. Permanently delete user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account.",
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (user.role === "admin") {
            const adminCount = await User.countDocuments({
                role: "admin",
                status: "active",
                approvalStatus: "approved",
            });

            if (adminCount <= 1) {
                return res.status(400).json({
                    success: false,
                    message: "The last active Admin account cannot be deleted.",
                });
            }
        }

        await User.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "User deleted successfully.",
        });
    } catch (error) {
        console.error("Delete user error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete user.",
        });
    }
};

module.exports = {
    getUsers,
    getUserById,
    approveUser,
    rejectUser,
    updateUserStatus,
    deleteUser,
};
