
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";

import {
    User,
    Seller,
    Category,
    Product,
    SellerPlan,
    Subscription,
} from "../modules/index.js";

const seedPlans = [
    {
        name: "Free",
        description: "For new marketplace sellers",
        price: 0,
        billingCycle: "monthly",
        limits: { maxProducts: 10, maxImagesPerProduct: 5 },
        features: { analytics: false, prioritySupport: false },
        isActive: true,
    },
    {
        name: "Pro",
        description: "For growing businesses",
        price: 499,
        billingCycle: "monthly",
        limits: { maxProducts: 100, maxImagesPerProduct: 8 },
        features: { analytics: true, prioritySupport: false },
        isActive: true,
    },
    {
        name: "Business",
        description: "For established sellers",
        price: 999,
        billingCycle: "monthly",
        limits: { maxProducts: 500, maxImagesPerProduct: 10 },
        features: { analytics: true, prioritySupport: true },
        isActive: true,
    },
];

const seedCategories = [
    { name: "Electronics", slug: "electronics", description: "Electronic devices and gadgets" },
    { name: "Fashion", slug: "fashion", description: "Clothing and accessories" },
    { name: "Home & Living", slug: "home-living", description: "Home essentials and decor" },
    { name: "Beauty", slug: "beauty", description: "Beauty and personal care" },
    { name: "Sports", slug: "sports", description: "Sports and fitness products" },
    { name: "Books", slug: "books", description: "Books and learning materials" },
];

const sellerData = [
    {
        name: "Tech Hub Store",
        email: "tech@marketsphere.demo",
        storeName: "Tech Hub",
        slug: "tech-hub",
        description: "Everyday technology and electronics",
    },
    {
        name: "Urban Fashion Store",
        email: "fashion@marketsphere.demo",
        storeName: "Urban Fashion",
        slug: "urban-fashion",
        description: "Contemporary clothing and accessories",
    },
    {
        name: "Home Essentials Store",
        email: "home@marketsphere.demo",
        storeName: "Home Essentials",
        slug: "home-essentials",
        description: "Useful products for comfortable living",
    },
];

const image = (id) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const productData = [
    {
        sellerSlug: "tech-hub",
        categorySlug: "electronics",
        name: "Wireless Bluetooth Headphones",
        description: "Comfortable wireless headphones with clear sound and everyday battery life.",
        brand: "SoundWave",
        price: 2499,
        stock: 30,
        sku: "TECH-HEAD-001",
        image: image("photo-1505740420928-5e560c06d30e"),
    },
    {
        sellerSlug: "tech-hub",
        categorySlug: "electronics",
        name: "Smart Watch",
        description: "A smart wearable for notifications, activity tracking and everyday use.",
        brand: "Pulse",
        price: 3499,
        stock: 25,
        sku: "TECH-WATCH-001",
        image: image("photo-1523275335684-37898b6baf30"),
    },
    {
        sellerSlug: "tech-hub",
        categorySlug: "electronics",
        name: "Compact Bluetooth Speaker",
        description: "Portable wireless speaker for music at home or on the go.",
        brand: "SoundWave",
        price: 1799,
        stock: 40,
        sku: "TECH-SPKR-001",
        image: image("photo-1608043152269-423dbba4e7e1"),
    },
    {
        sellerSlug: "tech-hub",
        categorySlug: "electronics",
        name: "Digital Camera",
        description: "A compact digital camera for capturing everyday memories.",
        brand: "Capture",
        price: 12999,
        stock: 8,
        sku: "TECH-CAM-001",
        image: image("photo-1516035069371-29a1b244cc32"),
    },

    {
        sellerSlug: "urban-fashion",
        categorySlug: "fashion",
        name: "Classic Cotton T-Shirt",
        description: "A comfortable cotton T-shirt for everyday casual wear.",
        brand: "Urban Basics",
        price: 599,
        stock: 60,
        sku: "FASH-TSHIRT-001",
        image: image("photo-1521572163474-6864f9cf17ab"),
    },
    {
        sellerSlug: "urban-fashion",
        categorySlug: "fashion",
        name: "Casual Sneakers",
        description: "Versatile casual sneakers designed for daily comfort.",
        brand: "StreetStep",
        price: 1999,
        stock: 35,
        sku: "FASH-SHOE-001",
        image: image("photo-1542291026-7eec264c27ff"),
    },
    {
        sellerSlug: "urban-fashion",
        categorySlug: "fashion",
        name: "Everyday Backpack",
        description: "A practical backpack with storage for daily essentials.",
        brand: "CarryCo",
        price: 1499,
        stock: 20,
        sku: "FASH-BAG-001",
        image: image("photo-1553062407-98eeb64c6a62"),
    },
    {
        sellerSlug: "urban-fashion",
        categorySlug: "fashion",
        name: "Minimal Wrist Watch",
        description: "A simple wristwatch with a clean design for everyday outfits.",
        brand: "Urban Time",
        price: 2299,
        stock: 15,
        sku: "FASH-WATCH-001",
        image: image("photo-1524805444758-089113d48a6d"),
    },

    {
        sellerSlug: "home-essentials",
        categorySlug: "home-living",
        name: "Ceramic Coffee Mug",
        description: "A reusable ceramic mug for coffee, tea and other hot drinks.",
        brand: "HomeCraft",
        price: 299,
        stock: 100,
        sku: "HOME-MUG-001",
        image: image("photo-1514228742587-6b1558fcca3d"),
    },
    {
        sellerSlug: "home-essentials",
        categorySlug: "home-living",
        name: "Decorative Table Lamp",
        description: "A modern table lamp for bedrooms and living spaces.",
        brand: "GlowHome",
        price: 1299,
        stock: 18,
        sku: "HOME-LAMP-001",
        image: image("photo-1507473885765-e6ed057f782c"),
    },
    {
        sellerSlug: "home-essentials",
        categorySlug: "home-living",
        name: "Indoor Plant Pot",
        description: "A decorative planter suitable for indoor plants and home decor.",
        brand: "GreenNest",
        price: 399,
        stock: 50,
        sku: "HOME-POT-001",
        image: image("photo-1485955900006-10f4d324d411"),
    },
    {
        sellerSlug: "home-essentials",
        categorySlug: "home-living",
        name: "Soft Cushion Cover",
        description: "A decorative cushion cover to refresh sofas and living spaces.",
        brand: "Comfort Living",
        price: 349,
        stock: 45,
        sku: "HOME-CUSHION-001",
        image: image("photo-1584100936595-c0654b55a2e2"),
    },
];

const runSeed = async () => {
    await connectDB();

    console.log("Seeding MarketSphere...");

    const adminPassword = await bcrypt.hash(
        process.env.SEED_ADMIN_PASSWORD || "AdminDemo123!",
        12
    );

    const admin = await User.findOneAndUpdate(
        { email: "admin@marketsphere.demo" },
        {
            $set: {
                name: "MarketSphere Admin",
                password: adminPassword,
                role: "admin",
                isActive: true,
            },
        },
        { upsert: true, new: true, runValidators: true }
    );

    const plans = {};

    for (const planData of seedPlans) {
        plans[planData.name] = await SellerPlan.findOneAndUpdate(
            { name: planData.name },
            { $set: planData },
            { upsert: true, new: true, runValidators: true }
        );
    }

    const categories = {};

    for (const categoryData of seedCategories) {
        categories[categoryData.slug] = await Category.findOneAndUpdate(
            { slug: categoryData.slug },
            { $set: categoryData },
            { upsert: true, new: true, runValidators: true }
        );
    }

    const sellerPlanMap = {
        "tech-hub": plans.Pro,
        "urban-fashion": plans.Free,
        "home-essentials": plans.Business,
    };
    const sellers = {};

    for (const sellerDataItem of sellerData) {
        const email = sellerDataItem.email;
        const assignedPlan = sellerPlanMap[sellerDataItem.slug] || plans.Free;

        const password = await bcrypt.hash("SellerDemo123!", 12);

        const user = await User.findOneAndUpdate(
            { email },
            {
                $set: {
                    name: sellerDataItem.name,
                    password,
                    role: "seller",
                    isActive: true,
                },
            },
            { upsert: true, new: true, runValidators: true }
        );

        const seller = await Seller.findOneAndUpdate(
            { user: user._id },
            {
                $set: {
                    storeName: sellerDataItem.storeName,
                    slug: sellerDataItem.slug,
                    description: sellerDataItem.description,
                    contactEmail: email,
                    status: "approved",
                    plan: assignedPlan._id,
                },
            },
            { upsert: true, new: true, runValidators: true }
        );

        await Subscription.findOneAndUpdate(
            { seller: seller._id },
            {
                $set: {
                    plan: assignedPlan._id,
                    status: "active",
                    startDate: new Date(),
                    autoRenew: false,
                },
            },
            { upsert: true, new: true, runValidators: true }
        );

        sellers[sellerDataItem.slug] = seller;
    }

    for (const item of productData) {
        const seller = sellers[item.sellerSlug];
        const category = categories[item.categorySlug];

        const productSlug = item.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");

        await Product.findOneAndUpdate(
            { seller: seller._id, slug: productSlug },
            {
                $set: {
                    seller: seller._id,
                    category: category._id,
                    name: item.name,
                    slug: productSlug,
                    description: item.description,
                    brand: item.brand,
                    images: [{ url: item.image, alt: item.name }],
                    variants: [
                        {
                            sku: item.sku,
                            attributes: { type: "Standard" },
                            price: item.price,
                            stock: item.stock,
                            isActive: true,
                        },
                    ],
                    status: "active",
                },
            },
            { upsert: true, new: true, runValidators: true }
        );
    }

    console.log("MarketSphere seed completed.");
    console.log("Admin:", admin.email);
    console.log("Sellers:", Object.keys(sellers).length);
    console.log("Categories:", Object.keys(categories).length);
    console.log("Products:", productData.length);

    await mongoose.disconnect();
};

runSeed().catch(async (error) => {
    console.error("Seed failed:", error);
    await mongoose.disconnect();
    process.exit(1);
});
