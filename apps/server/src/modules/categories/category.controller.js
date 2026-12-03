import {
    createCategorySchema,
    reviewCategorySchema,
    updateCategorySchema,
} from "./category.validation.js";
import * as categoryService from "./category.service.js";

export const list = async (req, res, next) => {
    try {
        const includeInactive =
            req.query.includeInactive === "true" && req.user?.role === "admin";
        const categories = await categoryService.listCategories({
            includeInactive,
        });

        res.status(200).json({
            success: true,
            categories,
        });
    } catch (error) {
        next(error);
    }
};

export const create = async (req, res, next) => {
    try {
        const validation = createCategorySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid category details",
                errors: validation.error.flatten(),
            });
        }

        const category = await categoryService.createCategory(validation.data);

        res.status(201).json({
            success: true,
            message: "Category created successfully",
            category,
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req, res, next) => {
    try {
        const validation = updateCategorySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid category update details",
                errors: validation.error.flatten(),
            });
        }

        const category = await categoryService.updateCategory(
            req.params.id,
            validation.data
        );

        res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category,
        });
    } catch (error) {
        next(error);
    }
};

export const review = async (req, res, next) => {
    try {
        const validation = reviewCategorySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Action must be approve or reject",
                errors: validation.error.flatten(),
            });
        }

        const category = await categoryService.reviewCategory(
            req.params.id,
            validation.data.action
        );

        res.status(200).json({
            success: true,
            message: `Category ${validation.data.action}d successfully`,
            category,
        });
    } catch (error) {
        next(error);
    }
};
