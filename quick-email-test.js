const nodemailer = require('nodemailer');

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'praneshbabu982005@gmail.com',
    pass: 'mavb dsfw nkax ickj'
  }
});

// Generate OTP (same as in auth.js)
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send test verification email
const sendTestVerificationEmail = async () => {
  try {
    console.log('📧 Sending test verification email...');
    
    const testName = 'Test User';
    const testEmail = 'praneshbabu982005@gmail.com';
    const verificationOTP = generateOTP();
    
    console.log('🔢 Generated OTP:', verificationOTP);
    
    const verificationEmail = `
      <h2>Welcome to Task Manager!</h2>
      <p>Hi ${testName},</p>
      <p>Your verification code is: <strong>${verificationOTP}</strong></p>
      <p>This code will expire in 10 minutes.</p>
      <p>Best regards,<br>Task Manager Team</p>
    `;
    
    console.log('📝 Email content:');
    console.log(verificationEmail);
    
    const result = await transporter.sendMail({
      from: 'praneshbabu982005@gmail.com',
      to: testEmail,
      subject: 'Email Verification - Task Manager',
      html: verificationEmail
    });
    
    console.log('✅ Test verification email sent successfully!');
    console.log('Message ID:', result.messageId);
    console.log('📧 Check your email inbox and spam folder');
    console.log('🔢 Use this OTP for testing:', verificationOTP);
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
  }
};

sendTestVerificationEmail(); 