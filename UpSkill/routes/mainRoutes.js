const express = require('express');
const router = express.Router();
const Contact = require('../models/contact');

router.get('/contact', (req, res) => {
  res.render('contact', { page: 'contact' });
});

router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, age, institution, business, reason, donation, amount, callback, message } = req.body;

    const newMessage = new Contact({
      name,
      email,
      phone,
      age,
      institution,
      business,
      reason,
      donation: donation === 'yes',
      amount: amount ? parseInt(amount) : null,
      callback: callback === 'yes',
      message
    });

    await newMessage.save();
    res.render('contact-success', { name }); // success page
  } catch (err) {
    console.error('Error saving contact form:', err);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
