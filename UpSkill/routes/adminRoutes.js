const express = require('express'); 
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { ensureAdmin } = require('../middleware/auth');

// === Models ===
const Course = require('../models/Course');
const User = require('../models/User'); // ✅ <--- Missing import added

// === Multer Configuration ===
// We'll use different folders for clarity
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// === Admin Dashboard ===
router.get('/dashboard', ensureAdmin, async (req, res) => {
  const courseCount = await Course.countDocuments();
  const userCount = await User.countDocuments(); // ✅ already correct
  res.render('dashboard', { courseCount, userCount, page: 'dashboard' });
});


router.get('/add-course', ensureAdmin, (req, res) => {
  res.render('addCourse', { page: 'addCourse' });
});


router.post(
  '/add-course',
  ensureAdmin,
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'videos', maxCount: 10 },
    { name: 'materials', maxCount: 10 }
  ]),
  async (req, res) => {
    try {
      const { title, description, author } = req.body;

      // Thumbnail
      const thumbnailPath = req.files['thumbnail']
        ? `/uploads/${req.files['thumbnail'][0].filename}`
        : '/uploads/default_course.png';

      // Videos array
      const videos = [];
      if (req.body.videoTitles && Array.isArray(req.body.videoTitles)) {
        req.body.videoTitles.forEach((t, i) => {
          videos.push({
            title: t,
            description: req.body.videoDescriptions[i],
            filePath: `/uploads/${req.files['videos'][i].filename}`
          });
        });
      } else if (req.body.videoTitles) {
        videos.push({
          title: req.body.videoTitles,
          description: req.body.videoDescriptions,
          filePath: `/uploads/${req.files['videos'][0].filename}`
        });
      }

      // Materials (PDFs, docs, etc.)
      const materials = [];
      if (req.files['materials']) {
        req.files['materials'].forEach(file => {
          materials.push({
            name: file.originalname,
            fileType: path.extname(file.originalname),
            filePath: `/uploads/${file.filename}`
          });
        });
      }

      // Create course entry
      const newCourse = new Course({
        title,
        description,
        author,
        thumbnail: thumbnailPath,
        videos,
        materials
      });

      await newCourse.save();
      res.redirect('/manage-courses');
    } catch (err) {
      console.error('Error adding course:', err);
      res.status(500).send('Internal Server Error');
    }
  }
);

router.get('/manage-courses', ensureAdmin, async (req, res) => {
  const courses = await Course.find();
  res.render('manageCourses', { courses, page: 'manageCourses' });
});


router.post('/delete-course/:id', ensureAdmin, async (req, res) => {
  await Course.findByIdAndDelete(req.params.id);
  res.redirect('/manage-courses');
});

router.get('/manage-learners', ensureAdmin, async (req, res) => {
  try {
    const learners = await User.find({ role: 'Learner' });
    res.render('manageLearners', { learners, page: 'manageLearners' });
  } catch (err) {
    console.error('Error loading learners:', err);
    res.status(500).send('Internal Server Error');
  }
});


router.post('/delete-learner/:id', ensureAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.redirect('/manage-learners');
  } catch (err) {
    console.error('Error deleting learner:', err);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
