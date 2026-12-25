import mongoose from 'mongoose';

let cached = globalThis.__mongooseCache;
if (!cached) {
    cached = globalThis.__mongooseCache = { conn: null, promise: null };
}

const connectDB = async () => {
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI environment variable is not set');
    }

    if (!cached.promise) {
        mongoose.set('bufferCommands', false);
        mongoose.connection.once('connected', () => console.log('database connected'));

        cached.promise = mongoose
            .connect(process.env.MONGODB_URI, {
                serverSelectionTimeoutMS: 10000,
                tls: true,
                tlsAllowInvalidCertificates: false,
            })
            .then((mongooseInstance) => mongooseInstance)
            .catch((err) => {
                cached.promise = null;
                throw err;
            });
    }

    cached.conn = await cached.promise;
    return cached.conn;
};

export default connectDB;
