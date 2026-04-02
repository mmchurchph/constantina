import mongoose from 'mongoose';

const mongoURI = process.env.MONGODB_URI!;

if (!mongoURI) {
  throw new Error('Constantina: MongoDB Missing Environment Variables');
}

interface MongooseConnection {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Extend global to store cached connection
declare global {
  var mongoose: MongooseConnection | undefined;
}

let cached: MongooseConnection = global.mongoose ?? { conn: null, promise: null };

/**
 * Opens and caches a Mongoose connection to MongoDB.
 *
 * Re-uses an existing connection on subsequent calls, avoiding duplicate
 * connections in Next.js hot-reload and serverless environments.
 *
 * @returns The active Mongoose connection instance.
 * @throws If `MONGODB_URI` is not set in the environment.
 */
export const connectDatabase = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongoURI, {
      bufferCommands: false,
    });
  }

  cached.conn = await cached.promise;
  global.mongoose = cached;

  return cached.conn;
};
