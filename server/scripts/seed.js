import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Inquiry from '../models/Inquiry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/basamatch';
const DATA_DIR = path.join(__dirname, '..', 'data');

export async function seedDatabase(log = true) {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000, dbName: 'basamatch' });
    }

    if (log) console.log('🌱 Connected to MongoDB for seeding...');

    // Read JSON files
    const usersRaw = await fs.readFile(path.join(DATA_DIR, 'users.json'), 'utf-8');
    const propertiesRaw = await fs.readFile(path.join(DATA_DIR, 'properties.json'), 'utf-8');
    const inquiriesRaw = await fs.readFile(path.join(DATA_DIR, 'inquiries.json'), 'utf-8');

    const usersData = JSON.parse(usersRaw);
    const propertiesData = JSON.parse(propertiesRaw);
    const inquiriesData = JSON.parse(inquiriesRaw);

    // 1. Seed Users
    let usersCount = 0;
    for (const u of usersData) {
      const exists = await User.findOne({ email: u.email.toLowerCase() });
      if (!exists) {
        await User.create({
          name: u.name,
          email: u.email.toLowerCase(),
          password: u.password,
          plainPasswordForTesting: u.plainPasswordForTesting,
          role: u.role,
          phone: u.phone,
          city: u.city,
          bio: u.bio,
          verified: u.verified !== false,
          memberSince: u.memberSince || '2024',
          preferences: u.preferences,
          savedProperties: u.savedProperties || [],
          activeListingsCount: u.activeListingsCount || 0,
          inquiriesCount: u.inquiriesCount || 0,
          responseRate: u.responseRate || '92%'
        });
        usersCount++;
      }
    }

    // 2. Seed Properties
    let propertiesCount = 0;
    for (const p of propertiesData) {
      const exists = await Property.findOne({
        $or: [{ customId: p.id }, { title: p.title }]
      });
      if (!exists) {
        await Property.create({
          customId: p.id,
          title: p.title,
          location: p.location,
          fullLocation: p.fullLocation,
          propertyType: p.propertyType,
          rent: p.rent,
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          size: p.size,
          availableFrom: p.availableFrom,
          verified: p.verified,
          featured: p.featured,
          description: p.description,
          amenities: p.amenities,
          details: p.details,
          owner: p.owner
        });
        propertiesCount++;
      }
    }

    // 3. Seed Inquiries
    let inquiriesCount = 0;
    for (const inq of inquiriesData) {
      const exists = await Inquiry.findOne({
        $or: [{ customId: inq.id }, { message: inq.message, senderEmail: inq.senderEmail }]
      });
      if (!exists) {
        await Inquiry.create({
          customId: inq.id,
          propertyId: inq.propertyId,
          propertyTitle: inq.propertyTitle,
          senderName: inq.senderName,
          senderEmail: inq.senderEmail,
          senderPhone: inq.senderPhone,
          message: inq.message,
          type: inq.type,
          viewingDate: inq.viewingDate,
          viewingTime: inq.viewingTime,
          status: inq.status,
          reply: inq.reply
        });
        inquiriesCount++;
      }
    }

    if (log) {
      console.log(`✅ Seed complete:`);
      console.log(`   - Users seeded: ${usersCount}`);
      console.log(`   - Properties seeded: ${propertiesCount}`);
      console.log(`   - Inquiries seeded: ${inquiriesCount}`);
    }

    return { usersCount, propertiesCount, inquiriesCount };
  } catch (err) {
    if (log) console.error('❌ Seeding error:', err.message);
    throw err;
  }
}

// Run standalone if called directly
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase(true)
    .then(() => {
      console.log('Database ready!');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

