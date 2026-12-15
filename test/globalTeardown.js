import mongoose from 'mongoose';

export default async function globalTeardown() {
  await mongoose.disconnect();
  if (global.__MONGOD__) {
    await global.__MONGOD__.stop();
  }
}