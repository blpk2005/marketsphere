import { Cart, Product, Seller } from "../index.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

const isProductPurchasable = async (product) => {
    if (!product || product.status !== "active") {
        return false;
    }

    const approvedSeller = await Seller.exists({
        _id: product.seller,
        status: "approved",
    });

    return Boolean(approvedSeller);
};

export const getCart = async (userId) => {
    const cart = await Cart.findOne({ user: userId }).populate({
        path: "items.product",
        select: "name slug images variants seller status",
        populate: {
            path: "seller",
            select: "storeName slug logo status",
        },
    });

    if (!cart) {
        return { user: userId, items: [] };
    }

    const cartObj = cart.toObject();
    cartObj.items = cartObj.items.filter(
        (item) =>
            item.product &&
            item.product.status === "active" &&
            item.product.seller?.status === "approved"
    );

    return cartObj;
};

export const addToCart = async (userId, data) => {
    const { productId, variantId, quantity } = data;

    assertValidObjectId(productId, "product ID");
    assertValidObjectId(variantId, "variant ID");

    const product = await Product.findOne({
        _id: productId,
        status: "active",
    });

    if (!(await isProductPurchasable(product))) {
        throw createError("Product is unavailable", 404);
    }

    const variant = product.variants.id(variantId);

    if (!variant || !variant.isActive) {
        throw createError("Product variant is unavailable", 404);
    }

    if (variant.stock < quantity) {
        throw createError("Requested quantity exceeds available stock", 400);
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
        cart = await Cart.create({
            user: userId,
            items: [],
        });
    }

    const existingItem = cart.items.find(
        (item) =>
            item.product.toString() === productId &&
            item.variantId.toString() === variantId
    );

    if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;

        if (newQuantity > variant.stock) {
            throw createError("Requested quantity exceeds available stock", 400);
        }

        existingItem.quantity = newQuantity;
    } else {
        cart.items.push({
            product: product._id,
            variantId,
            quantity,
        });
    }

    await cart.save();

    return getCart(userId);
};

export const updateCartItem = async (userId, itemId, quantity) => {
    assertValidObjectId(itemId, "cart item ID");

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        throw createError("Cart not found", 404);
    }

    const item = cart.items.id(itemId);

    if (!item) {
        throw createError("Cart item not found", 404);
    }

    const product = await Product.findOne({
        _id: item.product,
        status: "active",
    });

    if (!(await isProductPurchasable(product))) {
        throw createError("Product is unavailable", 404);
    }

    const variant = product.variants.id(item.variantId);

    if (!variant || !variant.isActive || quantity > variant.stock) {
        throw createError("Requested quantity is unavailable", 400);
    }

    item.quantity = quantity;

    await cart.save();

    return getCart(userId);
};

export const removeCartItem = async (userId, itemId) => {
    assertValidObjectId(itemId, "cart item ID");

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        throw createError("Cart not found", 404);
    }

    const item = cart.items.id(itemId);

    if (!item) {
        throw createError("Cart item not found", 404);
    }

    item.deleteOne();

    await cart.save();

    return getCart(userId);
};

export const clearCart = async (userId) => {
    await Cart.findOneAndUpdate(
        { user: userId },
        { $set: { items: [] } }
    );

    return { items: [] };
};
