const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

// Import models
const User = require('./models/User');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hms';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Patient.deleteMany({}),
      Doctor.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing users, patients, doctors');

    // --- Create Admin ---
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@demo.com',
      password: 'demo123',
      role: 'admin',
    });
    console.log('👤 Admin created:', adminUser.email);

    // --- Create Doctors ---
    const doctorData = [
      { username: 'dr_priya', email: 'doctor@demo.com', specialization: 'Cardiologist', qualifications: 'MBBS, MD Cardiology', experience: 12, consultationFee: 800, phone: '+91 98765 43210', bio: 'Specialist in cardiac care with over 12 years experience.' },
      { username: 'dr_arjun', email: 'arjun@demo.com', specialization: 'Neurologist', qualifications: 'MBBS, DM Neurology', experience: 8, consultationFee: 700, phone: '+91 98765 11111' },
      { username: 'dr_meena', email: 'meena@demo.com', specialization: 'Pediatrician', qualifications: 'MBBS, MD Pediatrics', experience: 6, consultationFee: 500, phone: '+91 98765 22222' },
      { username: 'dr_kumar', email: 'kumar@demo.com', specialization: 'Orthopedic', qualifications: 'MBBS, MS Orthopedics', experience: 10, consultationFee: 600, phone: '+91 98765 33333' },
    ];

    for (const d of doctorData) {
      const user = await User.create({
        username: d.username,
        email: d.email,
        password: 'demo123',
        role: 'doctor',
      });
      await Doctor.create({
        userId: user._id,
        specialization: d.specialization,
        qualifications: d.qualifications,
        experience: d.experience,
        consultationFee: d.consultationFee,
        phone: d.phone,
        bio: d.bio || '',
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Wednesday', startTime: '09:00', endTime: '13:00', isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '17:00', isAvailable: true },
        ],
      });
      console.log(`🩺 Doctor created: ${d.email}`);
    }

    // --- Create Patients ---
    const patientData = [
      { username: 'patient_rahul', email: 'patient@demo.com', age: 28, gender: 'male', phone: '+91 99999 00001', bloodGroup: 'O+' },
      { username: 'patient_ananya', email: 'ananya@demo.com', age: 34, gender: 'female', phone: '+91 99999 00002', bloodGroup: 'A+' },
    ];

    for (const p of patientData) {
      const user = await User.create({
        username: p.username,
        email: p.email,
        password: 'demo123',
        role: 'patient',
      });
      await Patient.create({
        userId: user._id,
        age: p.age,
        gender: p.gender,
        phone: p.phone,
        bloodGroup: p.bloodGroup,
        medicalHistory: [
          { condition: 'Hypertension', diagnosis: 'Stage 1', notes: 'Managed with medication' },
        ],
      });
      console.log(`👤 Patient created: ${p.email}`);
    }

    console.log('\n✅ Seed complete!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('DEMO CREDENTIALS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:   admin@demo.com   / demo123');
    console.log('Doctor:  doctor@demo.com  / demo123');
    console.log('Patient: patient@demo.com / demo123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seedData();
