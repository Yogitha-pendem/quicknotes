import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Untitled note',
    },
    content: {
      type: String,
      trim: true,
      maxlength: 20000,
      default: '',
    },
    color: {
      type: String,
      enum: ['lavender', 'mint', 'peach', 'blue', 'rose'],
      default: 'lavender',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model('Note', noteSchema);
