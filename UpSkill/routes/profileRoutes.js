const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');

router.get('/profile', ensureAuthenticated, async (req, res) => {
  const user = await User.findById(req.session.user._id).populate('enrolledCourses');
  res.render('profile', { user, page: 'profile' });
});

// router.get('/profile', ensureAuthenticated, async (req, res) => {
//   const user = await User.findById(req.session.user._id).populate('enrolledCourses');
//   res.render('profile', { user });
// });

router.post('/profile/edit', ensureAuthenticated, async (req, res) => {
  const { username, email, age, password } = req.body;
  await User.findByIdAndUpdate(req.session.user._id, { username, email, age, password });
  res.redirect('/profile');
});

module.exports = router;
