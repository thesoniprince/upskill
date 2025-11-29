const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: String,
  username: String,
  contact: String,
  age: Number,
  password: String,
  role: { type: String, enum: ['Learner', 'Admin'], default: 'Learner' },
  profilePic: { type: String, default: '/uploads/default.png' },
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  viewedMedia: [{ type: String }]
});

module.exports = mongoose.model('User', userSchema);
