import Category from "./category.model.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

const makeSlug = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

export const listCategories = async ({ includeInactive = false } = {}) => {
    const filter = includeInactive ? {} : { isActive: true };
    const query = Category.find(filter).sort({ name: 1 });
    if (includeInactive) {
        query.populate("requestedBy", "storeName slug");
    }
    return query.lean();
};

export const createCategory = async (data) => {
    const slug = makeSlug(data.name);

    if (!slug) {
        throw createError("Category name must contain alphanumeric characters", 400);
    }

    if (data.parentCategory) {
        const parent = await Category.findById(data.parentCategory);
        if (!parent) {
            throw createError("Parent category not found", 404);
        }
    }

    const duplicate = await Category.findOne({
        $or: [{ slug }, { name: data.name }],
    });

    if (duplicate) {
        throw createError("Category with this name or slug already exists", 409);
    }

    return Category.create({
        ...data,
        slug,
    });
};

export const updateCategory = async (categoryId, data) => {
    assertValidObjectId(categoryId, "category ID");

    const category = await Category.findById(categoryId);
    if (!category) {
        throw createError("Category not found", 404);
    }

    if (data.parentCategory) {
        if (String(data.parentCategory) === String(categoryId)) {
            throw createError("Category cannot be its own parent", 400);
        }
        const parent = await Category.findById(data.parentCategory);
        if (!parent) {
            throw createError("Parent category not found", 404);
        }
    }

    if (data.name) {
        const slug = makeSlug(data.name);
        if (!slug) {
            throw createError("Category name must contain alphanumeric characters", 400);
        }

        const duplicate = await Category.findOne({
            _id: { $ne: category._id },
            $or: [{ slug }, { name: data.name }],
        });

        if (duplicate) {
            throw createError("Category with this name or slug already exists", 409);
        }

        category.slug = slug;
    }

    Object.assign(category, data);
    await category.save();

    return category;
};

export const reviewCategory = async (categoryId, action) => {
    assertValidObjectId(categoryId, "category ID");

    const category = await Category.findById(categoryId);
    if (!category) {
        throw createError("Category not found", 404);
    }

    if (action === "approve") {
        category.approvalStatus = "approved";
        category.isActive = true;
    } else {
        category.approvalStatus = "rejected";
        category.isActive = false;
    }

    await category.save();
    return category;
};
