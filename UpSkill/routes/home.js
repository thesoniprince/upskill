const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const Contact = require('../models/contact'); // optional - only if contact model exists

//  Home Page with Live Stats 
router.get('/', async (req, res) => {
  try {
const [courseCount, learnerCount, adminCount, messageCount] = await Promise.all([
  Course.countDocuments(),
  User.countDocuments({ role: { $regex: /^learner$/i } }),
  User.countDocuments({ role: { $regex: /^admin$/i } }),
  Contact.countDocuments()
]);
console.log({ courseCount, learnerCount, adminCount, messageCount }); // debug

    res.render('home', {
      page: 'home',
      stats: { courseCount, learnerCount, adminCount, messageCount }
    });
  } catch (err) {
    console.error('Error loading home page stats:', err);
    res.render('home', { page: 'home', stats: { courseCount: 0, learnerCount: 0, adminCount: 0, messageCount: 0 } });
  }
});

//  About Page 
router.get('/about', (req, res) => {
  res.render('about', { page: 'about' });
});

//  Courses Page (List All) 
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.render('courses', { courses, page: 'courses' });
  } catch (err) {
    console.error('Error loading courses:', err);
    res.render('courses', { courses: [], page: 'courses' });
  }
});

module.exports = router;
