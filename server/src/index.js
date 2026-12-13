import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import authRouter from './routes/auth.js';
import notesRouter from './routes/notes.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quicknotes';
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required. Add a strong secret to server/.env.');
}

app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', authRouter);
app.use('/api/notes', notesRouter);
app.use((err, _req, res, _next) => {
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: err.message });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ message: 'Request body must be valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong while processing the request.' });
});

try {
  await mongoose.connect(mongoUri);
  app.listen(port, () => {
    console.log(`QuickNotes API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error(`Could not connect to MongoDB at ${mongoUri}. Check MONGODB_URI and make sure MongoDB is running.`);
  console.error(error);
  process.exitCode = 1;
}
