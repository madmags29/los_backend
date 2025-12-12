// Quick test to create superadmin
const mongoose = require('mongoose');
require('dotenv').config();

const OTP = require('./src/models/OTP');

async function getSuperadminOTP() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const phoneNumber = '+919876543210';
    const otpRecord = await OTP.findOne({ phoneNumber }).sort({ createdAt: -1 });
    
    if (otpRecord) {
      console.log(`\n✓ OTP for ${phoneNumber}: ${otpRecord.otp}`);
      console.log(`\nNow run this command to create superadmin:`);
      console.log(`curl -X POST http://localhost:5000/api/auth/verify-otp \\`);
      console.log(`  -H "Content-Type: application/json" \\`);
      console.log(`  -d '{"phoneNumber": "${phoneNumber}", "otp": "${otpRecord.otp}", "name": "Admin User", "email": "admin@longevityos.com"}'`);
    } else {
      console.log('No OTP found');
    }
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

getSuperadminOTP();
