
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error(
                "MONGO_URI is missing. Check apps/server/.env"
            );
        }

        console.log("Connecting to MongoDB...");

        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 10000,
        });

        console.log("MongoDB connected successfully!");
        console.log(`Database: ${mongoose.connection.name}`);

    } catch (error) {
        console.error("MongoDB Connection Error:");
        console.error(error.message);
        throw error;
    }
};

export default connectDB;
