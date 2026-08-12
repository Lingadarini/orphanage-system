const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendDonationEmail = async (donorEmail, donorName, orphanageName, category, donationType, quantity, deliveryMethod) => {
  // Email to Donor
  await transporter.sendMail({
    from: `"Hope TN" <${process.env.SMTP_USER}>`,
    to: donorEmail,
    subject: '✅ Your Donation Request is Received – Hope TN',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #eee;border-radius:12px">
        <h2 style="color:#1A6B6B">🏠 Hope TN – Orphanage Support Network</h2>
        <p>Dear <strong>${donorName}</strong>,</p>
        <p>Thank you so much for your kind donation! Your support means the world to the children at <strong>${orphanageName}</strong>.</p>
        <div style="background:#FDF6EE;padding:20px;border-radius:10px;margin:20px 0">
          <h3 style="color:#E8A045;margin-top:0">Donation Details</h3>
          <p><strong>Orphanage:</strong> ${orphanageName}</p>
          <p><strong>Category:</strong> ${category}</p>
          <p><strong>Donation Type:</strong> ${donationType}</p>
          <p><strong>Quantity:</strong> ${quantity}</p>
          <p><strong>Delivery Method:</strong> ${deliveryMethod.replace('_',' ')}</p>
        </div>
        <p>Our team will contact you shortly to coordinate the delivery.</p>
        <p style="color:#1A6B6B"><strong>Together we can make a difference! ❤️</strong></p>
        <hr style="border:none;border-top:1px solid #eee"/>
        <p style="font-size:12px;color:#999">Hope TN – Tamil Nadu Orphanage Support Network</p>
      </div>
    `
  });
};

module.exports = { sendDonationEmail };