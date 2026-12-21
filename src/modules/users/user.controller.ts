
import { type Request, type Response } from "express";
import * as userService from "./user.service.js";
import { ObjectId } from "mongodb";

import {
    getAllUsers,
    updateUserRole,
} from "./user.service.js";

import type { UserRole } from "./user.interface.js";

const VALID_ROLES: UserRole[] = ["buyer", "seller", "admin"];

// Get All Users
export const getUsers = async (req: Request, res: Response) => {
    try {
        const users = await getAllUsers();

        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: users,
        });
    } catch (error) {
        console.error("Get users error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve users.",
        });
    }
};

// Change User Role
export const changeUserRole = async (
    req: Request,
    res: Response
) => {
    try {
        // Get and validate user ID
        const id = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required.",
            });
        }

        // Get requested role
        const { role } = req.body;

        // Validate role
        if (
            typeof role !== "string" ||
            !VALID_ROLES.includes(role as UserRole)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role. Allowed roles: buyer, seller, admin.",
            });
        }

        // Admin cannot change their own role
        if (req.user?.id === id) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your own role.",
            });
        }

        // Update user role
        const updatedUser = await updateUserRole(
            id,
            role as UserRole
        );

        // User not found
        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: `User role updated to ${role} successfully.`,
            data: updatedUser,
        });
    } catch (error) {
        console.error("Change user role error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update user role.",
        });
    }
};


// Get Featured Creators (Public)
export const getFeaturedCreators = async (
    req: Request,
    res: Response
) => {
    try {
        const creators = await userService.getFeaturedCreators();

        return res.status(200).json({
            success: true,
            message: "Featured creators retrieved successfully.",
            data: creators,
        });
    } catch (error) {
        console.error("Get featured creators error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve featured creators.",
        });
    }
};

// Get All Creators (Public)
export const getAllCreators = async (
    req: Request,
    res: Response
) => {
    try {
        const creators = await userService.getAllCreators();

        return res.status(200).json({
            success: true,
            message: "Creators retrieved successfully.",
            data: creators,
        });
    } catch (error) {
        console.error("Get all creators error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve creators.",
        });
    }
};

// Get Single Creator Details (Public)
export const getCreatorById = async (
    req: Request,
    res: Response
) => {
    try {
        const id = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Creator ID is required.",
            });
        }

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid creator ID.",
            });
        }

        const creator = await userService.getCreatorById(id);

        if (!creator) {
            return res.status(404).json({
                success: false,
                message: "Creator not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Creator details retrieved successfully.",
            data: creator,
        });
    } catch (error) {
        console.error("Get creator details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve creator details.",
        });
    }
};

