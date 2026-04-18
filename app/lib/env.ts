const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Constantina: Missing environment variable: ${key}`);
  return value;
};

export const COLLECTION_NAMES = {
  CONFIGS: requireEnv('MONGODB_COLLECTION_CONFIGS'),
  LOGS: requireEnv('MONGODB_COLLECTION_LOGS'),
};
