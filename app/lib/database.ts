import { connectDatabase as connect } from '@mmchurchph/models';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) throw new Error('Constantina: Missing MONGODB_URI');

/**
 * Connects to MongoDB with `MONGODB_URI`, reusing the cached connection.
 */
export const connectDatabase = () => connect(MONGODB_URI);
