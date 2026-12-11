
require("dotenv").config();

const dns = require("dns");

// Use the same DNS configuration as server.js
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const createManager = async () => {
    try {
        const {
            MANAGER_NAME,
            MANAGER_EMAIL,
            MANAGER_PASSWORD,
        } = process.env;

        if (!MANAGER_NAME || !MANAGER_EMAIL || !MANAGER_PASSWORD) {
            throw new Error("Manager environment variables are missing.");
        }

        if (MANAGER_PASSWORD.length < 8) {
            throw new Error("Manager password must contain at least 8 characters.");
        }

        await connectDB();

        const existingUser = await User.findOne({
            email: MANAGER_EMAIL.toLowerCase().trim(),
        });

        if (existingUser) {
            console.log("An account with this email already exists.");
            return;
        }

        const manager = await User.create({
            name: MANAGER_NAME,
            email: MANAGER_EMAIL,
            password: MANAGER_PASSWORD,
            role: "manager",
            status: "active",
        });

        console.log("Manager account created successfully.");
        console.log("Manager email:", manager.email);
        console.log("Manager ID:", manager._id);
    } catch (error) {
        console.error("Manager creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createManager();
