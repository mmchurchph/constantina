const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Constantina: Missing environment variable: ${key}`);
  return value;
};

export const COLLECTION_NAMES = {
  ADMINS: requireEnv('MONGODB_COLLECTION_ADMINS'),
  BAPTISM: requireEnv('MONGODB_COLLECTION_BAPTISM'),
  CONFIGS: requireEnv('MONGODB_COLLECTION_CONFIGS'),
  CONFIRMATION: requireEnv('MONGODB_COLLECTION_CONFIRMATION'),
  LOGS: requireEnv('MONGODB_COLLECTION_LOGS'),
  MEMBERS: requireEnv('MONGODB_COLLECTION_MEMBERS'),
  OFFICIANTS: requireEnv('MONGODB_COLLECTION_OFFICIANTS'),
};
