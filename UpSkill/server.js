
// Upskill LMS - Main Server


const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');
const connectDB = require('./config/db');


const homeRoutes = require('./routes/home');
const mainRoutes = require('./routes/mainRoutes');

const courseRoutes = require('./routes/courseRoutes');
const adminRoutes = require('./routes/adminRoutes');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const learnerRoutes = require('./routes/learnerRoutes');

const app = express();


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(methodOverride('_method'));
app.use(session({ 
  secret: 'upskill_secret', 
  resave: false, 
  saveUninitialized: false 
}));
app.use(flash());


// Make user and flash messages available in all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
//   res.locals.success_msg = req.flash('success_msg');
//   res.locals.error_msg = req.flash('error_msg');
//   res.locals.error = req.flash('error');
  next();
});


app.use('/', homeRoutes);
app.use('/', mainRoutes);
// app.use('/', contactRoutes);
app.use('/', courseRoutes);
app.use('/', adminRoutes);
app.use('/', authRoutes);
app.use('/', profileRoutes);
app.use('/', learnerRoutes);

// === 404 Handler ===
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
})


const PORT = process.env.PORT || 3000;
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Upskill LMS running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to database:', err);
  });

// Run using: node server.




// // To run the server, use the command: node server.js
// const express = require('express');
// const app = express();
// const path = require('path');
// const mongoose = require('mongoose');
// const session = require('express-session');
// const flash = require('connect-flash');
// const methodOverride = require('method-override');

// // === Routes ===
// const homeRoutes = require('./routes/home');
// const contactRoutes = require('./routes/mainRoutes');
// const courseRoutes = require('./routes/courseRoutes');
// const adminRoutes = require('./routes/adminRoutes');
// const authRoutes = require('./routes/authRoutes');
// const profileRoutes = require('./routes/profileRoutes');

// // === Middleware Setup ===
// app.use(express.urlencoded({ extended: true }));
// app.use(methodOverride('_method'));
// app.use(express.static(path.join(__dirname, 'public')));
// app.use(session({ secret: 'upskill_secret', resave: false, saveUninitialized: false }));
// app.use(flash());

// // ✅ Make logged-in user available in all EJS templates
// app.use((req, res, next) => {
//   res.locals.user = req.session.user || null;
//   next();
// });


// // === View Engine ===
// app.set('view engine', 'ejs');
// app.set('views', path.join(__dirname, 'views'));

// // === Connect to MongoDB ===
// mongoose.connect('mongodb://127.0.0.1:27017/upskill_lms', { useNewUrlParser: true, useUnifiedTopology: true })
//   .then(() => console.log('✅ MongoDB Connected'))
//   .catch(err => console.error('❌ MongoDB Connection Error:', err));

// // === Use Routes ===
// app.use('/', homeRoutes);
// app.use('/', contactRoutes);
// app.use('/', courseRoutes);
// app.use('/', adminRoutes);
// app.use('/', authRoutes);
// app.use('/', profileRoutes);

// // === Start Server ===
// const PORT = 3000;
// app.listen(PORT, () => console.log(`🚀 Upskill LMS running at http://localhost:${PORT}`));
