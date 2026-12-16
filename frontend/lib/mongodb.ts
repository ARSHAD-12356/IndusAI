import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;
let cached = (global as any).mongoose_v3;

if (!cached) {
    cached = (global as any).mongoose_v3 = { conn: null, promise: null };
}

async function dbConnect() {
    if (!MONGODB_URI) {
        throw new Error("MONGODB_URI is not set. Add it to frontend/.env.local and restart the dev server.");
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
            serverSelectionTimeoutMS: 10000,
        };

        console.log("Attempting to connect to MongoDB...");
        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            console.log("Successfully connected to MongoDB");
            return mongoose;
        }).catch((err) => {
            console.error("MongoDB connection failed:", err);
            cached.promise = null; // allow the next request to retry instead of reusing a failed attempt
            throw err;
        });
    }
    cached.conn = await cached.promise;
    return cached.conn;
}

export default dbConnect;
