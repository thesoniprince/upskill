const mongoose = require('mongoose');

// Each course can contain multiple videos, PDFs, or images
const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  author: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  thumbnail: String,

  // Array of uploaded videos (with details)
  videos: [
    {
      title: String,
      description: String,
      filePath: String
    }
  ],

  // Array of supporting materials (PDFs, images, etc.)
  materials: [
    {
      name: String,
      fileType: String,
      filePath: String
    }
  ],

  // Track learner progress and completion
  views: [
    {
      learnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      watchedVideos: [String],   // stores video filePaths
      viewedMaterials: [String], // stores material filePaths
      completedAt: { type: Date, default: null }
    }
  ]
});

module.exports = mongoose.model('Course', courseSchema);
