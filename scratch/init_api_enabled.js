const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env.local') });

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const users = mongoose.connection.collection('users');
  const result = await users.updateMany(
    { apiEnabled: { $exists: false } },
    { $set: { apiEnabled: true } }
  );

  console.log(`Updated ${result.modifiedCount} users.`);
  await mongoose.disconnect();
}

run().catch(console.error);
