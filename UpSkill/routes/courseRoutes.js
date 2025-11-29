const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const Course = require('../models/Course');
const User = require('../models/User');

// Enroll in Course
router.post('/enroll/:id', ensureAuthenticated, async (req, res) => {
  const course = await Course.findById(req.params.id);
  const user = await User.findById(req.session.user._id);

  if (!user.enrolledCourses.includes(course._id)) {
    user.enrolledCourses.push(course._id);
    await user.save();
  }

  res.redirect('/profile');
});

// Unenroll from Course
router.post('/unenroll/:id', ensureAuthenticated, async (req, res) => {
  const user = await User.findById(req.session.user._id);
  user.enrolledCourses = user.enrolledCourses.filter(
    c => c.toString() !== req.params.id
  );
  await user.save();
  res.redirect('/profile');
});

// View a Course
// View a Course
router.get('/course/:id', ensureAuthenticated, async (req, res) => {
  const course = await Course.findById(req.params.id);
  const user = await User.findById(req.session.user._id);

  if (!course) return res.status(404).send('Course not found');

  const isAdmin = user.role === 'Admin';
  const isEnrolled = user.enrolledCourses.includes(course._id);

  if (!isAdmin && !isEnrolled) {
    return res.status(403).send('Access Denied. Please enroll first.');
  }

  // ✅ Find this learner’s progress record
  const userProgress = course.views.find(v => v.learnerId.equals(user._id)) || {
    watchedVideos: [],
    viewedMaterials: [],
  };

  // Pass progress to EJS
  res.render('viewCourse', { course, user, userProgress, page: 'viewCourse' });
});


// Mark Resource as Viewed and detect completion
router.post('/course/:id/progress', ensureAuthenticated, async (req, res) => {
  try {
    const { resourceId, type } = req.body;
    const course = await Course.findById(req.params.id);
    const userId = req.session.user._id.toString();

    let learnerView = course.views.find(v => v.learnerId.equals(userId));
    if (!learnerView) {
      learnerView = { learnerId: userId, watchedVideos: [], viewedMaterials: [] };
      course.views.push(learnerView);
    }

    if (type === 'video' && !learnerView.watchedVideos.includes(resourceId)) {
      learnerView.watchedVideos.push(resourceId);
    }
    if (type === 'material' && !learnerView.viewedMaterials.includes(resourceId)) {
      learnerView.viewedMaterials.push(resourceId);
    }

    // Check if learner viewed everything
    const totalMedia = course.videos.length + course.materials.length;
    const viewedCount =
      learnerView.watchedVideos.length + learnerView.viewedMaterials.length;

    if (totalMedia > 0 && viewedCount >= totalMedia && !learnerView.completedAt) {
      learnerView.completedAt = new Date();
    }

    await course.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating progress:', err);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

module.exports = router;



// const express = require('express');
// const router = express.Router();
// const { ensureAuthenticated } = require('../middleware/auth');
// const Course = require('../models/Course');
// const User = require('../models/User');

// // Enroll in Course 
// router.post('/enroll/:id', ensureAuthenticated, async (req, res) => {
//   const course = await Course.findById(req.params.id);
//   const user = await User.findById(req.session.user._id);

//   if (!user.enrolledCourses.includes(course._id)) {
//     user.enrolledCourses.push(course._id);
//     await user.save();
//   }

//   res.redirect('/profile');
// });

// // Unenroll from Course 
// router.post('/unenroll/:id', ensureAuthenticated, async (req, res) => {
//   const user = await User.findById(req.session.user._id);
//   user.enrolledCourses = user.enrolledCourses.filter(
//     c => c.toString() !== req.params.id
//   );
//   await user.save();
//   res.redirect('/profile');
// });

// // View a Course 
// router.get('/course/:id', ensureAuthenticated, async (req, res) => {
//   try {
//     const course = await Course.findById(req.params.id);
//     const user = await User.findById(req.session.user._id);

//     if (!course) return res.status(404).send('Course not found');

//     const isAdmin = user.role === 'Admin';
//     const isEnrolled = user.enrolledCourses.includes(course._id);

//     // Only enrolled learners or admins can view
//     if (!isAdmin && !isEnrolled) {
//       return res.status(403).send('Access Denied. Please enroll first.');
//     }

//     // Make sure course has a views field
//     if (!Array.isArray(course.views)) course.views = [];

//     // Get learner's progress data
//     const learnerView = course.views.find(
//       v => v.learnerId && v.learnerId.toString() === req.session.user._id.toString()
//     );

//     course.userProgress = learnerView || { watchedVideos: [], viewedMaterials: [] };

//     res.render('viewCourse', { course, user, page: 'viewCourse' });
//   } catch (err) {
//     console.error('Error loading course:', err);
//     res.status(500).send('Error loading course');
//   }
// });

// // Mark Resource as Viewed
// router.post('/course/:id/progress', ensureAuthenticated, async (req, res) => {
//   try {
//     const { resourceId, type } = req.body;
//     const course = await Course.findById(req.params.id);
//     if (!course) return res.status(404).json({ error: 'Course not found' });

//     // Ensure views array exists
//     if (!Array.isArray(course.views)) course.views = [];

//     // Find or create learner view record
//     let learnerView = course.views.find(
//       v => v.learnerId && v.learnerId.toString() === req.session.user._id.toString()
//     );

//     if (!learnerView) {
//       learnerView = {
//         learnerId: req.session.user._id,
//         watchedVideos: [],
//         viewedMaterials: []
//       };
//       course.views.push(learnerView);
//     }

//     // Update watched or viewed list
//     if (type === 'video' && !learnerView.watchedVideos.includes(resourceId)) {
//       learnerView.watchedVideos.push(resourceId);
//     } else if (type === 'material' && !learnerView.viewedMaterials.includes(resourceId)) {
//       learnerView.viewedMaterials.push(resourceId);
//     }

//     await course.save();
//     res.json({ success: true });
//   } catch (err) {
//     console.error('Error updating progress:', err);
//     res.status(500).json({ error: 'Failed to update progress' });
//   }
// });

// module.exports = router;
