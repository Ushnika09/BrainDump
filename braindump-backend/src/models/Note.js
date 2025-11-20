import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      maxlength: [50000, 'Content cannot exceed 50000 characters'],
    },
    category: {
      type: String,
      enum: ['personal', 'work', 'ideas', 'study', 'projects', 'general'],
      default: 'general',
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function(tags) {
          return tags.length <= 10;
        },
        message: 'Cannot have more than 10 tags',
      },
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
noteSchema.index({ user: 1, isPinned: -1, updatedAt: -1 });

// Text index for search functionality
noteSchema.index({ title: 'text', content: 'text' });

// Virtual property to get category color
noteSchema.virtual('categoryColor').get(function() {
  const colorMap = {
    personal: '#3B82F6',  // Blue
    work: '#EF4444',      // Red
    ideas: '#F59E0B',     // Yellow/Amber
    study: '#10B981',     // Green
    projects: '#8B5CF6',  // Purple
    general: '#6B7280',   // Gray
  };
  return colorMap[this.category];
});

// Ensure virtuals are included in JSON
noteSchema.set('toJSON', { virtuals: true });
noteSchema.set('toObject', { virtuals: true });

const Note = mongoose.model('Note', noteSchema);

export default Note;