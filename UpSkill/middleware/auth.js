module.exports = {
  ensureAuthenticated: (req, res, next) => {
    if (req.session.user) return next();
    res.redirect('/login');
  },
  ensureAdmin: (req, res, next) => {
    if (req.session.user && req.session.user.role === 'Admin') return next();
    res.redirect('/');
  }
};
