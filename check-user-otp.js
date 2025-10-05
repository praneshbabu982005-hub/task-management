const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/task-manager', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User model (same as in the server)
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// Check user and OTP
const checkUserOTP = async () => {
  try {
    console.log('🔍 Checking user and OTP in database...');
    
    const user = await User.findOne({ email: 'praneshbabu982005@gmail.com' });
    
    if (user) {
      console.log('✅ User found:');
      console.log('Name:', user.name);
      console.log('Email:', user.email);
      console.log('Email Verified:', user.isEmailVerified);
      console.log('OTP Token:', user.resetPasswordToken);
      console.log('OTP Expires:', user.resetPasswordExpires);
      console.log('Created At:', user.createdAt);
      
      if (user.resetPasswordToken) {
        console.log('\n🔢 Current OTP in database:', user.resetPasswordToken);
        console.log('⏰ OTP expires at:', user.resetPasswordExpires);
        console.log('⏰ Current time:', new Date());
        console.log('⏰ Is OTP expired?', new Date() > user.resetPasswordExpires);
      }
    } else {
      console.log('❌ User not found');
    }
    
  } catch (error) {
    console.error('❌ Error checking user:', error);
  } finally {
    mongoose.connection.close();
  }
};

checkUserOTP(); 