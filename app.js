import express from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ObjectId } from 'mongodb';

const fields = ['fullName', 'email', 'phone', 'gender', 'department'];

// Asks for username "admin" and the admin password
function requireAdmin(password) {
  const hash = (text) => createHash('sha256').update(text).digest();
  const expected = hash(`admin:${password}`);
  return (req, res, next) => {
    const [type, encoded = ''] = (req.headers.authorization || '').split(' ');
    const given = hash(Buffer.from(encoded, 'base64').toString());
    if (type === 'Basic' && timingSafeEqual(given, expected)) return next();
    res.set('WWW-Authenticate', 'Basic realm="Admin"').status(401).json({ error: 'Admin login required.' });
  };
}

export function createApp(students, adminPassword) {
  const app = express();
  app.use(express.json());
  const admin = requireAdmin(adminPassword);

  // Only these files are public, so .env and the code are never served
  const send = (name) => (req, res) =>
    res.sendFile(fileURLToPath(new URL(`./${name}`, import.meta.url)));
  app.get('/', send('index.html'));
  app.get('/style.css', send('style.css'));
  app.get('/script.js', send('script.js'));
  app.get('/admin', admin, send('admin.html'));
  app.get('/admin.js', admin, send('admin.js'));

  // List all students, newest first
  app.get('/api/students', admin, async (req, res) => {
    res.json(await students.find().sort({ createdAt: -1 }).toArray());
  });

  // Register a new student
  app.post('/api/students', async (req, res) => {
    const student = {};
    for (const field of fields) {
      const value = req.body?.[field];
      if (typeof value !== 'string' || !value.trim()) {
        return res.status(400).json({ error: 'Please fill in all fields.' });
      }
      student[field] = value.trim();
    }
    student.email = student.email.toLowerCase();
    student.createdAt = new Date();

    try {
      await students.insertOne(student);
      res.status(201).json({ ok: true });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ error: 'This email is already registered.' });
      }
      throw err;
    }
  });

  // Delete a student
  app.delete('/api/students/:id', admin, async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid ID.' });
    }
    const result = await students.deleteOne({ _id: new ObjectId(req.params.id) });
    if (!result.deletedCount) return res.status(404).json({ error: 'Student not found.' });
    res.status(204).end();
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: 'Something went wrong. Try again.' });
  });

  return app;
}
