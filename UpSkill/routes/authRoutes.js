const express = require('express');
const router = express.Router();
const User = require('../models/User');
const multer = require('multer');
const upload = multer({ dest: 'public/uploads/' });

//  Home Page
// router.get('/', (req, res) => res.render('home', { page: 'home' }));

//  About Page
router.get('/about', (req, res) => res.render('about', { page: 'about' }));

//  Contact Page
router.get('/contact', (req, res) => res.render('contact', { page: 'contact' }));

//  Courses Page
router.get('/courses', async (req, res) => {
  const Course = require('../models/Course');
  const courses = await Course.find();
  res.render('courses', { courses, page: 'courses' });
});

//  Signup Page
router.get('/signup', (req, res) => res.render('signup', { page: 'signup' }));
router.post('/signup', upload.single('profilePic'), async (req, res) => {
  const { email, username, contact, age, password, role } = req.body;
  const user = new User({
    email, username, contact, age, password, role,
    profilePic: req.file ? `/uploads/${req.file.filename}` : '/uploads/default.png'
  });
  await user.save();
  res.redirect('/login');
});

//  Login Page
router.get('/login', (req, res) => res.render('login', { page: 'login' }));
router.post('/login', async (req, res) => {
  const { email, username, password, role } = req.body;
  const user = await User.findOne({
    $or: [{ email }, { username }], password, role
  });
  if (!user) return res.redirect('/login');
  req.session.user = user;
  if (role === 'Admin') res.redirect('/dashboard');
  else res.redirect('/profile');
});

//  Logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
