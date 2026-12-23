import dns from 'node:dns';
import { MongoClient } from 'mongodb';

// Node on Android (Termux) often cannot find the system DNS, so use a public one
if (process.platform === 'android') dns.setServers(['8.8.8.8', '1.1.1.1']);

const password = process.env.MONGODB_PASSWORD;
if (!password) {
  console.error('Please write your password in the .env file (MONGODB_PASSWORD=...)');
  process.exit(1);
}

// encodeURIComponent lets the password contain characters like @ # / :
const uri = `mongodb+srv://jobcreation794_db_user:${encodeURIComponent(password)}@cluster0.0shkbmk.mongodb.net/`;
const client = new MongoClient(uri);

export async function connectToMongoDB() {
  await client.connect();
  console.log('You successfully connected to MongoDB!');
  return client;
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}
