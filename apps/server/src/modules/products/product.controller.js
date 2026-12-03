
import {
    createProductSchema,
    updateProductSchema,
    productStatusSchema,
} from "./product.validation.js";

import * as productService from "./product.service.js";

const handleValidationError = (res, error) => {
    return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.flatten(),
    });
};

export const create = async (req, res, next) => {
    try {
        const validation = createProductSchema.safeParse(req.body);

        if (!validation.success) {
            return handleValidationError(res, validation.error);
        }

        const product = await productService.createProduct(
            req.user._id,
            validation.data
        );

        res.status(201).json({
            success: true,
            message: "Product submitted for approval",
            product,
        });
    } catch (error) {
        next(error);
    }
};

export const list = async (req, res, next) => {
    try {
        const result = await productService.getProducts(req.query);

        res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const getById = async (req, res, next) => {
    try {
        const product = await productService.getProductById(req.params.id);

        res.status(200).json({
            success: true,
            product,
        });
    } catch (error) {
        next(error);
    }
};

export const getBySlug = async (req, res, next) => {
    try {
        const product = await productService.getProductBySlug(req.params.slug);

        res.status(200).json({
            success: true,
            product,
        });
    } catch (error) {
        next(error);
    }
};

export const mine = async (req, res, next) => {
    try {
        const result = await productService.getSellerProducts(
            req.user._id,
            req.query
        );

        res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req, res, next) => {
    try {
        const validation = updateProductSchema.safeParse(req.body);

        if (!validation.success) {
            return handleValidationError(res, validation.error);
        }

        const product = await productService.updateProduct(
            req.user._id,
            req.params.id,
            validation.data
        );

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product,
        });
    } catch (error) {
        next(error);
    }
};

export const changeStatus = async (req, res, next) => {
    try {
        const validation = productStatusSchema.safeParse(req.body);

        if (!validation.success) {
            return handleValidationError(res, validation.error);
        }

        const product = await productService.updateProductStatus(
            req.user._id,
            req.params.id,
            validation.data.status
        );

        res.status(200).json({
            success: true,
            message: "Product status updated",
            product,
        });
    } catch (error) {
        next(error);
    }
};

export const remove = async (req, res, next) => {
    try {
        const product = await productService.archiveProduct(
            req.user._id,
            req.params.id
        );

        res.status(200).json({
            success: true,
            message: "Product archived successfully",
            product,
        });
    } catch (error) {
        next(error);
    }
};
