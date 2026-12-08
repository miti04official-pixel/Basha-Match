import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/basamatch';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      dbName: 'basamatch'
    });
    isConnected = true;
    console.log(`🍃 [MongoDB] Successfully connected to database: ${mongoose.connection.name}`);
    return true;
  } catch (err) {
    isConnected = false;
    console.warn(`⚠️  [MongoDB] Connection notice: Unable to reach MongoDB at "${uri}".`);
    console.warn(`📁 [Storage] Falling back to local JSON files (server/data/). App will run normally!`);
    console.warn(`💡 [Hint] To connect MongoDB: start your local MongoDB service, or paste your MongoDB Atlas URI in Website/.env`);
    return false;
  }
}

export function isMongoConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

export default connectDB;

