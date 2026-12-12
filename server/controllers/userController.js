
const User = require("../models/User");
const AdminGuard = require("../models/AdminGuard");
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
    let session;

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

        session = await mongoose.startSession();

        let updatedUser = null;
        let failure = null;

        await session.withTransaction(async () => {
            failure = null;
            updatedUser = null;

            const user = await User.findById(id).session(session);

            if (!user) {
                failure = {
                    status: 404,
                    message: "User not found.",
                };
                return;
            }

            if (user.role === "admin" && status !== "active") {
                // Serialize administrator deactivation and suspension.
                await AdminGuard.updateOne(
                    { _id: "admin-management" },
                    { $inc: { revision: 1 } },
                    { session }
                );

                const activeAdminCount = await User.countDocuments({
                    role: "admin",
                    status: "active",
                }).session(session);

                if (activeAdminCount <= 1) {
                    failure = {
                        status: 400,
                        message:
                            "The last active Admin account cannot be deactivated or suspended.",
                    };
                    return;
                }
            }

            user.status = status;
            await user.save({ session });

            updatedUser = user;
        });

        if (failure) {
            return res.status(failure.status).json({
                success: false,
                message: failure.message,
            });
        }

        return res.status(200).json({
            success: true,
            message: "User account status updated successfully.",
            data: sanitizeUser(updatedUser),
        });
    } catch (error) {
        console.error("Update user status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update user status.",
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


// 6. Permanently delete user

const deleteUser = async (req, res) => {
    let session;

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

        session = await mongoose.startSession();

        let failure = null;
        let deleted = false;

        await session.withTransaction(async () => {
            failure = null;
            deleted = false;

            const user = await User.findById(id).session(session);

            if (!user) {
                failure = {
                    status: 404,
                    message: "User not found.",
                };
                return;
            }

            if (user.role === "admin") {
                // Serialize administrator deletion with other admin changes.
                await AdminGuard.updateOne(
                    { _id: "admin-management" },
                    { $inc: { revision: 1 } },
                    { session }
                );

                const adminCount = await User.countDocuments({
                    role: "admin",
                    status: "active",
                    approvalStatus: "approved",
                }).session(session);

                if (adminCount <= 1) {
                    failure = {
                        status: 400,
                        message:
                            "The last active Admin account cannot be deleted.",
                    };
                    return;
                }
            }

            await User.deleteOne(
                { _id: id },
                { session }
            );

            deleted = true;
        });

        if (failure) {
            return res.status(failure.status).json({
                success: false,
                message: failure.message,
            });
        }

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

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
    } finally {
        if (session) {
            await session.endSession();
        }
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
