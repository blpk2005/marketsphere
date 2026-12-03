import mongoose from "mongoose";
import { User, Seller, SellerPlan, Subscription } from "../index.js";
import { createError } from "../../utils/appError.js";

const makeSlug = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

export const applyAsSeller = async (userId, data) => {
    const user = await User.findById(userId);

    if (!user || !user.isActive) {
        throw createError("User account not found", 404);
    }

    if (user.role !== "buyer") {
        throw createError("Only buyer accounts can apply as sellers", 403);
    }

    const existing = await Seller.findOne({ user: userId });

    if (existing && existing.status !== "rejected") {
        throw createError("A seller application already exists", 409);
    }

    const freePlan = await SellerPlan.findOne({
        name: "Free",
        isActive: true,
    });

    if (!freePlan) {
        throw createError("Free seller plan is not configured", 500);
    }

    const slug = makeSlug(data.storeName);

    if (!slug) {
        throw createError("Store name must contain alphanumeric characters", 400);
    }

    const duplicateSlug = await Seller.findOne({
        slug,
        ...(existing ? { _id: { $ne: existing._id } } : {}),
    });

    if (duplicateSlug) {
        throw createError("This store name is already taken", 409);
    }

    const session = await mongoose.startSession();

    try {
        let seller;

        await session.withTransaction(async () => {
            if (existing) {
                existing.storeName = data.storeName;
                existing.slug = slug;
                existing.description = data.description || "";
                existing.logo = data.logo || "";
                existing.contactEmail = data.contactEmail || user.email;
                existing.phone = data.phone || user.phone || "";
                existing.status = "pending";
                existing.plan = freePlan._id;
                await existing.save({ session });
                seller = existing;

                const activeSub = await Subscription.findOne({
                    seller: seller._id,
                    status: "active",
                }).session(session);

                if (!activeSub) {
                    await Subscription.create(
                        [
                            {
                                seller: seller._id,
                                plan: freePlan._id,
                                status: "active",
                                startDate: new Date(),
                            },
                        ],
                        { session }
                    );
                }
            } else {
                [seller] = await Seller.create(
                    [
                        {
                            user: user._id,
                            storeName: data.storeName,
                            slug,
                            description: data.description || "",
                            logo: data.logo || "",
                            contactEmail: data.contactEmail || user.email,
                            phone: data.phone || user.phone || "",
                            status: "pending",
                            plan: freePlan._id,
                        },
                    ],
                    { session }
                );

                await Subscription.create(
                    [
                        {
                            seller: seller._id,
                            plan: freePlan._id,
                            status: "active",
                            startDate: new Date(),
                        },
                    ],
                    { session }
                );
            }
        });

        return seller;
    } finally {
        await session.endSession();
    }
};

export const getMySellerProfile = async (userId) => {
    const seller = await Seller.findOne({ user: userId })
        .populate("plan", "name price limits");

    if (!seller) {
        throw createError("Seller profile not found", 404);
    }

    return seller;
};

export const updateMySellerProfile = async (userId, data) => {
    const seller = await Seller.findOne({ user: userId }).populate(
        "plan",
        "name price limits"
    );

    if (!seller) {
        throw createError("Seller profile not found", 404);
    }

    if (seller.status !== "approved") {
        throw createError(
            "Only approved sellers can update store profile details",
            403
        );
    }

    if (data.logo !== undefined) {
        seller.logo = data.logo;
    }
    if (data.description !== undefined) {
        seller.description = data.description;
    }
    if (data.contactEmail !== undefined) {
        seller.contactEmail = data.contactEmail;
    }
    if (data.phone !== undefined) {
        seller.phone = data.phone;
    }
    if (data.address !== undefined) {
        seller.address = {
            street: data.address.street ?? seller.address?.street ?? "",
            city: data.address.city ?? seller.address?.city ?? "",
            state: data.address.state ?? seller.address?.state ?? "",
            country: data.address.country ?? seller.address?.country ?? "",
            postalCode:
                data.address.postalCode ?? seller.address?.postalCode ?? "",
        };
    }

    await seller.save();

    return seller;
};
