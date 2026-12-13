import { Router } from 'express';
import mongoose from 'mongoose';
import Note from '../models/Note.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);
const priorities = ['low', 'medium', 'high'];
const editableFields = ['title', 'content', 'color', 'priority', 'isPinned'];
const fieldTypes = {
  title: 'string',
  content: 'string',
  color: 'string',
  priority: 'string',
  isPinned: 'boolean',
};

function getBodyError(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  const invalidField = fields.find(
    (field) => Object.hasOwn(body, field) && typeof body[field] !== fieldTypes[field],
  );
  if (invalidField) {
    return `${invalidField} must be a ${fieldTypes[invalidField]}.`;
  }
  if (Object.hasOwn(body, 'priority') && !priorities.includes(body.priority)) {
    return 'priority must be low, medium, or high.';
  }
  return null;
}

router.get('/', async (req, res) => {
  const notes = await Note.find({ userId: req.userId }).sort({ isPinned: -1, updatedAt: -1 });
  res.json(notes);
});

router.post('/', async (req, res) => {
  const bodyError = getBodyError(req.body, ['title', 'content', 'color', 'priority']);
  if (bodyError) {
    return res.status(400).json({ message: bodyError });
  }

  const note = await Note.create({
    userId: req.userId,
    title: req.body.title,
    content: req.body.content,
    color: req.body.color,
    priority: req.body.priority,
  });
  res.status(201).json(note);
});

router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid note ID.' });
  }

  const bodyError = getBodyError(req.body, editableFields);
  if (bodyError) {
    return res.status(400).json({ message: bodyError });
  }

  const changes = Object.fromEntries(
    editableFields
      .filter((field) => Object.hasOwn(req.body, field))
      .map((field) => [field, req.body[field]]),
  );
  if (Object.keys(changes).length === 0) {
    return res.status(400).json({ message: 'Provide at least one note field to update.' });
  }

  const note = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, changes, {
    new: true,
    runValidators: true,
  });
  if (!note) {
    return res.status(404).json({ message: 'Note not found.' });
  }
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid note ID.' });
  }

  const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!note) {
    return res.status(404).json({ message: 'Note not found.' });
  }
  res.status(204).end();
});

export default router;
