import { connectToMongoDB, disconnectFromMongoDB } from './db.js';
import { createApp } from './app.js';

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_PASSWORD (at least 8 characters)');
  process.exit(1);
}

try {
  const client = await connectToMongoDB();
  const students = client.db('school').collection('students');
  await students.createIndex({ email: 1 }, { unique: true });

  createApp(students, ADMIN_PASSWORD).listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
  });
} catch (err) {
  console.error('Could not start:', err.message);
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
  await disconnectFromMongoDB();
  process.exit(0);
});
