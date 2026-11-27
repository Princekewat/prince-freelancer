import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

export async function getMongoClient() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  let clientPromise = globalForMongo.mongoClientPromise;
  if (!clientPromise) {
    clientPromise = new MongoClient(uri).connect();
    globalForMongo.mongoClientPromise = clientPromise;
  }

  try {
    return await clientPromise;
  } catch (error) {
    if (globalForMongo.mongoClientPromise === clientPromise) {
      globalForMongo.mongoClientPromise = undefined;
    }
    throw error;
  }
}
