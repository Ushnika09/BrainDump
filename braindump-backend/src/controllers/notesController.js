import Note from '../models/Note.js';

// Get all notes for user
const getNotes = async (req, res) => {
  try {
    const { search, tag, category, archived } = req.query;

    // Build query
    let query = { user: req.user._id };

    // Filter by archived status
    query.isArchived = archived === 'true' ? true : false;

    // Search in title and content
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by tag
    if (tag) {
      query.tags = tag;
    }

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Fetch notes
    const notes = await Note.find(query)
      .sort({ isPinned: -1, updatedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    console.error('Get Notes Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching notes',
      error: error.message,
    });
  }
};

// Create new note
const createNote = async (req, res) => {
  try {
    const { title, content, tags, category } = req.body;

    // Validation
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title and content',
      });
    }

    const note = await Note.create({
      user: req.user._id,
      title,
      content,
      tags: tags || [],
      category: category || 'general',
    });

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: note,
    });
  } catch (error) {
    console.error('Create Note Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating note',
      error: error.message,
    });
  }
};

// Update note
const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note',
      });
    }

    // Update fields
    const { title, content, tags, category, isPinned, isArchived } = req.body;

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (tags !== undefined) note.tags = tags;
    if (category !== undefined) note.category = category;
    if (isPinned !== undefined) note.isPinned = isPinned;
    if (isArchived !== undefined) note.isArchived = isArchived;

    const updatedNote = await note.save();

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: updatedNote,
    });
  } catch (error) {
    console.error('Update Note Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating note',
      error: error.message,
    });
  }
};

// Delete note
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this note',
      });
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      data: {},
    });
  } catch (error) {
    console.error('Delete Note Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting note',
      error: error.message,
    });
  }
};

// Toggle pin status
const togglePin = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this note',
      });
    }

    note.isPinned = !note.isPinned;
    await note.save();

    res.status(200).json({
      success: true,
      message: `Note ${note.isPinned ? 'pinned' : 'unpinned'} successfully`,
      data: note,
    });
  } catch (error) {
    console.error('Toggle Pin Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling pin',
      error: error.message,
    });
  }
};

// Toggle archive status
const toggleArchive = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this note',
      });
    }

    note.isArchived = !note.isArchived;
    await note.save();

    res.status(200).json({
      success: true,
      message: `Note ${note.isArchived ? 'archived' : 'unarchived'} successfully`,
      data: note,
    });
  } catch (error) {
    console.error('Toggle Archive Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling archive',
      error: error.message,
    });
  }
};

// Get all unique tags for user
const getTags = async (req, res) => {
  try {
    const tags = await Note.distinct('tags', { 
      user: req.user._id,
      isArchived: false 
    });

    res.status(200).json({
      success: true,
      data: tags.sort(),
    });
  } catch (error) {
    console.error('Get Tags Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching tags',
      error: error.message,
    });
  }
};

// Get all available categories with colors
const getCategories = async (req, res) => {
  try {
    const categories = [
      { value: 'personal', label: 'Personal', color: '#3B82F6' },
      { value: 'work', label: 'Work', color: '#EF4444' },
      { value: 'ideas', label: 'Ideas', color: '#F59E0B' },
      { value: 'study', label: 'Study', color: '#10B981' },
      { value: 'projects', label: 'Projects', color: '#8B5CF6' },
      { value: 'general', label: 'General', color: '#6B7280' },
    ];

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('Get Categories Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories',
      error: error.message,
    });
  }
};

export {getNotes,createNote,updateNote,deleteNote,togglePin,toggleArchive,getTags,getCategories,};