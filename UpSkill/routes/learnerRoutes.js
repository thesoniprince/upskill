const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const Course = require('../models/Course');
const User = require('../models/User');

// Learner Dashboard
router.get('/learner-dashboard', ensureAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id).populate('enrolledCourses');

    const progressData = await Promise.all(
      user.enrolledCourses.map(async (course) => {
        const learnerView = course.views.find(v => v.learnerId.equals(user._id));
        const watched = learnerView?.watchedVideos?.length || 0;
        const viewed = learnerView?.viewedMaterials?.length || 0;
        const total = course.videos.length + course.materials.length;
        const progress = total > 0 ? Math.round(((watched + viewed) / total) * 100) : 0;

        return {
          id: course._id,
          title: course.title,
          author: course.author,
          progress,
          completed: progress === 100,
          completedAt: learnerView?.completedAt
            ? learnerView.completedAt.toLocaleDateString()
            : null,
        };
      })
    );

    const totalCourses = progressData.length;
    const completedCourses = progressData.filter(c => c.completed).length;

    res.render('learnerDashboard', {
      user,
      progressData,
      totalCourses,
      completedCourses,
      page: 'learnerDashboard'
    });
  } catch (err) {
    console.error('Error loading learner dashboard:', err);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
