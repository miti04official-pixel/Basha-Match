import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

// Import MongoDB Config & Models
import { connectDB, isMongoConnected } from './config/db.js';
import User from './models/User.js';
import Property from './models/Property.js';
import Inquiry from './models/Inquiry.js';
import { seedDatabase } from './scripts/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from Website root
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);
if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Ensure MongoDB is connected (cached across warm serverless invocations).
// On a normal server this resolves once on the first request; on Vercel it
// connects per warm function instance so the API never runs blind.
let dbReadyPromise = null;
function ensureDatabase() {
  if (!dbReadyPromise) {
    dbReadyPromise = connectDB()
      .then(async (connected) => {
        if (connected) {
          try {
            const userCount = await User.countDocuments();
            if (userCount === 0) {
              await seedDatabase(false);
            }
          } catch (err) {
            console.warn('Auto-seed check note:', err.message);
          }
        }
        return connected;
      })
      .catch((err) => {
        console.warn('Database bootstrap note:', err.message);
        return false;
      });
  }
  return dbReadyPromise;
}

app.use(async (req, res, next) => {
  await ensureDatabase();
  next();
});

const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const PROPERTIES_FILE = path.join(__dirname, 'data', 'properties.json');
const INQUIRIES_FILE = path.join(__dirname, 'data', 'inquiries.json');

// --- JSON Fallback Helpers ---
async function readJson(filePath, defaultValue = []) {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 2), 'utf-8');
      return defaultValue;
    }
    throw err;
  }
}

async function writeJson(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Safe lookup supporting both customId strings and Mongo ObjectIds
function findByCustomOrObjectId(Model, id) {
  const conditions = [{ customId: id }];
  if (/^[0-9a-fA-F]{24}$/.test(String(id))) {
    conditions.push({ _id: id });
  }
  return Model.findOne({ $or: conditions });
}

// User Sanitizer
function sanitizeUser(user) {
  if (!user) return null;
  const raw = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  delete raw.password;
  delete raw.plainPasswordForTesting;
  return {
    ...raw,
    token: 'jwt_mock_' + Buffer.from(String(raw.id || raw._id)).toString('base64')
  };
}

// --- Health & DB Status Endpoint ---
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: isMongoConnected() ? 'mongodb' : 'json_fallback',
    time: new Date().toISOString()
  });
});

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'renter' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const isOwner = role.toLowerCase() === 'owner';

    // 1. If MongoDB is connected:
    if (isMongoConnected()) {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await User.create({
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: isOwner ? 'owner' : 'renter',
        city: 'Khulna, Bangladesh',
        phone: '+880 1700-000000',
        bio: isOwner ? 'Property owner in Khulna.' : 'Looking for an ideal home.',
        verified: true,
        preferences: isOwner ? null : {
          location: 'Khulna City',
          budget: '৳6,000 – ৳15,000 / month',
          property: 'Apartment • 2+ bedrooms',
          amenities: 'Parking • Balcony • Wifi'
        },
        savedProperties: isOwner ? [] : ['1', '3'],
        activeListingsCount: isOwner ? 1 : 0,
        inquiriesCount: isOwner ? 3 : 0,
        responseRate: '92%'
      });

      return res.status(201).json({
        message: 'Account created successfully in MongoDB!',
        user: sanitizeUser(newUser)
      });
    }

    // 2. Fallback to JSON
    const users = await readJson(USERS_FILE, []);
    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: isOwner ? 'owner' : 'renter',
      city: 'Khulna, Bangladesh',
      phone: '+880 1700-000000',
      bio: isOwner ? 'Property owner in Khulna.' : 'Looking for an ideal home.',
      verified: true,
      preferences: isOwner ? null : {
        location: 'Khulna City',
        budget: '৳6,000 – ৳15,000 / month',
        property: 'Apartment • 2+ bedrooms',
        amenities: 'Parking • Balcony • Wifi'
      },
      savedProperties: isOwner ? [] : ['1', '3'],
      activeListingsCount: isOwner ? 1 : 0,
      inquiriesCount: isOwner ? 3 : 0,
      responseRate: '92%',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await writeJson(USERS_FILE, users);

    return res.status(201).json({
      message: 'Account created successfully!',
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. If MongoDB is connected:
    if (isMongoConnected()) {
      const user = await User.findOne({ email: cleanEmail });
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      return res.json({
        message: 'Signed in successfully via MongoDB!',
        user: sanitizeUser(user)
      });
    }

    // 2. Fallback to JSON
    const users = await readJson(USERS_FILE, []);
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    let isMatch = false;
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch && user.plainPasswordForTesting === password) {
        isMatch = true;
      }
    } else {
      isMatch = user.password === password;
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    return res.json({
      message: 'Signed in successfully!',
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during sign in.' });
  }
});

app.get('/api/auth/users', async (req, res) => {
  try {
    if (isMongoConnected()) {
      const users = await User.find();
      return res.json(users.map(u => sanitizeUser(u)));
    }
    const users = await readJson(USERS_FILE, []);
    res.json(users.map(u => sanitizeUser(u)));
  } catch (err) {
    res.status(500).json({ error: 'Failed to read users database.' });
  }
});

// Auth Middleware to protect listing and viewing endpoints
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Authentication required. Please sign in or register to view apartment listings.' 
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token || !token.startsWith('jwt_mock_')) {
      return res.status(401).json({ 
        error: 'Invalid session token. Please sign in again.' 
      });
    }

    const base64Id = token.replace('jwt_mock_', '');
    const userId = Buffer.from(base64Id, 'base64').toString('utf-8');

    if (isMongoConnected()) {
      let user = null;
      try {
        user = await User.findById(userId);
      } catch {
        // Not a valid ObjectId
      }
      if (!user) {
        user = await User.findOne({ $or: [{ email: userId }, { name: userId }] });
      }

      if (!user) {
        // Check JSON fallback user for seamless transition of older localStorage tokens
        const users = await readJson(USERS_FILE, []);
        const jsonUser = users.find(u => u.id === userId);
        if (jsonUser) {
          user = await User.findOne({ email: jsonUser.email.toLowerCase() }) || jsonUser;
        }
      }

      if (!user) {
        return res.status(401).json({ error: 'User session not found. Please sign in again.' });
      }

      req.user = user;
      return next();
    }

    // JSON mode
    const users = await readJson(USERS_FILE, []);
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(401).json({ 
        error: 'User session not found. Please sign in or register.' 
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Authentication check failed.' });
  }
}

// --- User Profile & Preferences Routes (Protected) ---
app.get('/api/user/profile', requireAuth, async (req, res) => {
  res.json(sanitizeUser(req.user));
});

app.put('/api/user/profile', requireAuth, async (req, res) => {
  try {
    const { name, phone, city, bio, preferences } = req.body;

    if (isMongoConnected() && req.user._id) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ error: 'User not found.' });

      if (name) user.name = name.trim();
      if (phone) user.phone = phone.trim();
      if (city) user.city = city.trim();
      if (bio) user.bio = bio.trim();
      if (preferences) {
        user.preferences = {
          ...(user.preferences || {}),
          ...preferences
        };
      }

      await user.save();
      return res.json({ message: 'Profile updated successfully in MongoDB.', user: sanitizeUser(user) });
    }

    // JSON Mode
    const users = await readJson(USERS_FILE, []);
    const idx = users.findIndex(u => u.id === req.user.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (name) users[idx].name = name.trim();
    if (phone) users[idx].phone = phone.trim();
    if (city) users[idx].city = city.trim();
    if (bio) users[idx].bio = bio.trim();
    if (preferences) {
      users[idx].preferences = {
        ...(users[idx].preferences || {}),
        ...preferences
      };
    }

    await writeJson(USERS_FILE, users);
    res.json({ message: 'Profile updated successfully.', user: sanitizeUser(users[idx]) });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// Saved Properties Toggle & Fetch
app.get('/api/user/saved-properties', requireAuth, async (req, res) => {
  try {
    const savedIds = req.user.savedProperties || [];

    if (isMongoConnected()) {
      const properties = await Property.find({
        $or: [
          { customId: { $in: savedIds } },
          { _id: { $in: savedIds.filter(id => id.match(/^[0-9a-fA-F]{24}$/)) } }
        ]
      });
      return res.json(properties.map(p => p.toJSON()));
    }

    const properties = await readJson(PROPERTIES_FILE, []);
    const savedList = properties.filter(p => savedIds.includes(p.id));
    res.json(savedList);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get saved properties.' });
  }
});

app.post('/api/user/saved-properties/:id', requireAuth, async (req, res) => {
  try {
    const propertyId = req.params.id;

    if (isMongoConnected() && req.user._id) {
      const user = await User.findById(req.user._id);
      let saved = user.savedProperties || [];
      let isSaved = false;

      if (saved.includes(propertyId)) {
        saved = saved.filter(id => id !== propertyId);
        isSaved = false;
      } else {
        saved.push(propertyId);
        isSaved = true;
      }

      user.savedProperties = saved;
      await user.save();
      return res.json({ isSaved, savedProperties: saved });
    }

    // JSON Mode
    const users = await readJson(USERS_FILE, []);
    const idx = users.findIndex(u => u.id === req.user.id);
    if (idx === -1) return res.status(404).json({ error: 'User not found.' });

    let saved = users[idx].savedProperties || [];
    let isSaved = false;

    if (saved.includes(propertyId)) {
      saved = saved.filter(id => id !== propertyId);
      isSaved = false;
    } else {
      saved.push(propertyId);
      isSaved = true;
    }

    users[idx].savedProperties = saved;
    await writeJson(USERS_FILE, users);

    res.json({ isSaved, savedProperties: saved });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update saved properties.' });
  }
});

// --- Inquiries Routes (Protected) ---
app.get('/api/inquiries', requireAuth, async (req, res) => {
  try {
    if (isMongoConnected()) {
      let filter = {};
      if (req.user.role !== 'owner') {
        filter = {
          $or: [
            { senderEmail: req.user.email.toLowerCase() },
            { senderName: req.user.name }
          ]
        };
      }
      const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 });
      return res.json(inquiries.map(i => i.toJSON()));
    }

    const inquiries = await readJson(INQUIRIES_FILE, []);
    if (req.user.role === 'owner') {
      res.json(inquiries);
    } else {
      const filtered = inquiries.filter(i => 
        (i.senderEmail && i.senderEmail.toLowerCase() === req.user.email.toLowerCase()) ||
        (i.senderName && i.senderName.toLowerCase() === req.user.name.toLowerCase())
      );
      res.json(filtered.length > 0 ? filtered : inquiries);
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inquiries.' });
  }
});

app.post('/api/inquiries', requireAuth, async (req, res) => {
  try {
    const { propertyId, propertyTitle, message, type = 'inquiry', viewingDate, viewingTime, phone } = req.body;
    if (!message && !viewingDate) {
      return res.status(400).json({ error: 'Message or viewing date is required.' });
    }

    if (isMongoConnected()) {
      const newInquiry = await Inquiry.create({
        customId: 'inq_' + Date.now(),
        propertyId: propertyId || '1',
        propertyTitle: propertyTitle || 'Modern 2 Bedroom Apartment',
        senderName: req.user.name,
        senderEmail: req.user.email,
        senderPhone: phone || req.user.phone || '+880 1711-000000',
        message: message || `Viewing requested for ${viewingDate} at ${viewingTime}`,
        type: type,
        viewingDate: viewingDate || null,
        viewingTime: viewingTime || null,
        status: type === 'viewing' ? 'viewing_scheduled' : 'new',
        reply: null
      });
      return res.status(201).json({ message: 'Inquiry submitted successfully in MongoDB!', inquiry: newInquiry.toJSON() });
    }

    const inquiries = await readJson(INQUIRIES_FILE, []);
    const newInquiry = {
      id: 'inq_' + Date.now(),
      propertyId: propertyId || '1',
      propertyTitle: propertyTitle || 'Modern 2 Bedroom Apartment',
      senderName: req.user.name,
      senderEmail: req.user.email,
      senderPhone: phone || req.user.phone || '+880 1711-000000',
      message: message || `Viewing requested for ${viewingDate} at ${viewingTime}`,
      type: type,
      viewingDate: viewingDate || null,
      viewingTime: viewingTime || null,
      status: type === 'viewing' ? 'viewing_scheduled' : 'new',
      createdAt: new Date().toISOString(),
      reply: null
    };

    inquiries.unshift(newInquiry);
    await writeJson(INQUIRIES_FILE, inquiries);

    res.status(201).json({ message: 'Inquiry submitted successfully!', inquiry: newInquiry });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit inquiry.' });
  }
});

app.post('/api/inquiries/:id/reply', requireAuth, async (req, res) => {
  try {
    const { replyText } = req.body;
    if (!replyText) {
      return res.status(400).json({ error: 'Reply text is required.' });
    }

    if (isMongoConnected()) {
      const inquiry = await findByCustomOrObjectId(Inquiry, req.params.id);
      if (!inquiry) return res.status(404).json({ error: 'Inquiry not found.' });
      inquiry.reply = replyText;
      inquiry.status = 'replied';
      await inquiry.save();
      return res.json({ message: 'Reply sent successfully in MongoDB!', inquiry: inquiry.toJSON() });
    }

    const inquiries = await readJson(INQUIRIES_FILE, []);
    const inquiry = inquiries.find(i => i.id === req.params.id);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    inquiry.reply = replyText;
    inquiry.status = 'replied';
    await writeJson(INQUIRIES_FILE, inquiries);

    res.json({ message: 'Reply sent successfully!', inquiry });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send reply.' });
  }
});

// --- Property Routes (Protected: No viewing/listing without auth) ---
app.get('/api/properties', requireAuth, async (req, res) => {
  try {
    const { location, type, minRent, maxRent, bedrooms, amenity } = req.query;

    if (isMongoConnected()) {
      const query = {};

      if (location && location.trim() !== '' && location !== 'all') {
        const locRegex = new RegExp(location.trim(), 'i');
        query.$or = [
          { location: locRegex },
          { fullLocation: locRegex },
          { title: locRegex }
        ];
      }

      if (type && type.trim() !== '' && type.toLowerCase() !== 'all') {
        query.propertyType = new RegExp(`^${type.trim()}$`, 'i');
      }

      if (minRent || maxRent) {
        query.rent = {};
        if (minRent) query.rent.$gte = parseInt(minRent, 10);
        if (maxRent) query.rent.$lte = parseInt(maxRent, 10);
      }

      if (bedrooms && bedrooms !== 'all') {
        if (bedrooms === '4+' || bedrooms === '4') {
          query.bedrooms = { $gte: 4 };
        } else {
          query.bedrooms = parseInt(bedrooms, 10);
        }
      }

      if (amenity) {
        const amenities = Array.isArray(amenity) ? amenity : [amenity];
        query.amenities = { $all: amenities };
      }

      const properties = await Property.find(query).sort({ createdAt: -1 });
      return res.json(properties.map(p => p.toJSON()));
    }

    // JSON Fallback
    let properties = await readJson(PROPERTIES_FILE, []);

    if (location && location.trim() !== '' && location !== 'all') {
      const loc = location.toLowerCase().trim();
      properties = properties.filter(p =>
        p.location.toLowerCase().includes(loc) ||
        p.fullLocation.toLowerCase().includes(loc) ||
        p.title.toLowerCase().includes(loc)
      );
    }

    if (type && type.trim() !== '' && type.toLowerCase() !== 'all') {
      properties = properties.filter(p =>
        p.propertyType.toLowerCase() === type.toLowerCase().trim()
      );
    }

    if (minRent) {
      const min = parseInt(minRent, 10);
      if (!isNaN(min)) {
        properties = properties.filter(p => p.rent >= min);
      }
    }

    if (maxRent) {
      const max = parseInt(maxRent, 10);
      if (!isNaN(max)) {
        properties = properties.filter(p => p.rent <= max);
      }
    }

    if (bedrooms && bedrooms !== 'all') {
      if (bedrooms === '4+' || bedrooms === '4') {
        properties = properties.filter(p => p.bedrooms >= 4);
      } else {
        const beds = parseInt(bedrooms, 10);
        if (!isNaN(beds)) {
          properties = properties.filter(p => p.bedrooms === beds);
        }
      }
    }

    if (amenity) {
      const amenities = Array.isArray(amenity) ? amenity : [amenity];
      properties = properties.filter(p =>
        amenities.every(a => p.amenities && p.amenities.includes(a))
      );
    }

    res.json(properties);
  } catch (err) {
    console.error('Error fetching properties:', err);
    res.status(500).json({ error: 'Failed to fetch properties.' });
  }
});

app.get('/api/properties/:id', requireAuth, async (req, res) => {
  try {
    if (isMongoConnected()) {
      const property = await findByCustomOrObjectId(Property, req.params.id);
      if (!property) return res.status(404).json({ error: 'Property not found.' });
      return res.json(property.toJSON());
    }

    const properties = await readJson(PROPERTIES_FILE, []);
    const property = properties.find(p => p.id === req.params.id);
    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }
    res.json(property);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch property details.' });
  }
});

app.post('/api/properties', requireAuth, async (req, res) => {
  try {
    const { title, location, propertyType, rent, bedrooms, bathrooms, size, availableFrom, description, photos, amenities } = req.body;

    if (!title || !location || !rent) {
      return res.status(400).json({ error: 'Title, location, and rent are required.' });
    }

    const parsedRent = parseInt(String(rent).replace(/[^0-9]/g, ''), 10) || 10000;
    const rawPhotos = Array.isArray(photos)
      ? photos.filter(p => typeof p === 'string' && p.length > 0).slice(0, 10)
      : [];

    const cleanPhotos = hasCloudinary && rawPhotos.length > 0
      ? await Promise.all(
          rawPhotos.map(async (photo) => {
            if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;
            const uploaded = await cloudinary.uploader.upload(photo, {
              folder: 'basamatch/properties',
              resource_type: 'image',
            });
            return uploaded.secure_url;
          })
        )
      : rawPhotos;

    const cleanAmenities = Array.isArray(amenities) && amenities.length > 0
      ? amenities
      : ["Parking", "Balcony", "Wifi", "Kitchen", "Security"];

    if (isMongoConnected()) {
      const newProperty = await Property.create({
        customId: String(Date.now()),
        title: title.trim(),
        location: location.trim(),
        fullLocation: location.trim() + ', Bangladesh',
        propertyType: propertyType || 'Apartment',
        rent: parsedRent,
        bedrooms: parseInt(bedrooms, 10) || 2,
        bathrooms: parseInt(bathrooms, 10) || 2,
        size: size ? (String(size).includes('sq ft') ? String(size) : `${size} sq ft`) : '1,100 sq ft',
        availableFrom: availableFrom || 'Immediate',
        verified: true,
        featured: false,
        description: description || 'Beautiful, clean property in a great location.',
        amenities: cleanAmenities,
        photos: cleanPhotos,
        details: {
          parking: "Covered parking",
          wifi: "High-speed internet",
          kitchen: "Modern kitchen",
          security: "24/7 security"
        },
        owner: {
          name: req.user.name || "Property Owner",
          phone: req.user.phone || "+880 1700-000000",
          email: req.user.email || "owner@basamatch.com"
        }
      });

      return res.status(201).json({ message: 'Property listed successfully in MongoDB!', property: newProperty.toJSON() });
    }

    const properties = await readJson(PROPERTIES_FILE, []);
    const newProperty = {
      id: String(Date.now()),
      title: title.trim(),
      location: location.trim(),
      fullLocation: location.trim() + ', Bangladesh',
      propertyType: propertyType || 'Apartment',
      rent: parsedRent,
      bedrooms: parseInt(bedrooms, 10) || 2,
      bathrooms: parseInt(bathrooms, 10) || 2,
      size: size ? (String(size).includes('sq ft') ? String(size) : `${size} sq ft`) : '1,100 sq ft',
      availableFrom: availableFrom || 'Immediate',
      verified: true,
      featured: false,
      description: description || 'Beautiful, clean property in a great location.',
      amenities: cleanAmenities,
      photos: cleanPhotos,
      details: {
        parking: "Covered parking",
        wifi: "High-speed internet",
        kitchen: "Modern kitchen",
        security: "24/7 security"
      },
      owner: {
        name: req.user.name || "Property Owner",
        phone: req.user.phone || "+880 1700-000000",
        email: req.user.email || "owner@basamatch.com"
      }
    };

    properties.unshift(newProperty);
    await writeJson(PROPERTIES_FILE, properties);

    res.status(201).json({ message: 'Property listed successfully!', property: newProperty });
  } catch (err) {
    console.error('Error adding property:', err);
    res.status(500).json({ error: err.message || 'Failed to save property.' });
  }
});

app.delete('/api/properties/:id', requireAuth, async (req, res) => {
  try {
    if (isMongoConnected()) {
      const property = await findByCustomOrObjectId(Property, req.params.id);
      if (!property) return res.status(404).json({ error: 'Property not found.' });
      if (property.owner?.email?.toLowerCase() !== req.user.email?.toLowerCase()) {
        return res.status(403).json({ error: 'You can only delete your own listings.' });
      }
      await Property.deleteOne({ _id: property._id });
      return res.json({ message: 'Property deleted.' });
    }

    const properties = await readJson(PROPERTIES_FILE, []);
    const target = properties.find(p => p.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'Property not found.' });
    if (target.owner?.email?.toLowerCase() !== req.user.email?.toLowerCase()) {
      return res.status(403).json({ error: 'You can only delete your own listings.' });
    }
    await writeJson(PROPERTIES_FILE, properties.filter(p => p.id !== req.params.id));
    res.json({ message: 'Property deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete property.' });
  }
});

// Unknown API routes always answer with JSON (never Express's HTML 404 page).
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Serve frontend build if dist folder exists (local production server).
// On Vercel the static frontend is served by the CDN and only /api/* reaches here.
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('BasaMatch Backend API is running on port ' + PORT);
    }
  });
});

// Always answer API errors with JSON so the frontend never tries to parse HTML.
app.use((err, req, res, next) => {
  console.error('Unhandled API error:', err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: 'Internal server error.' });
});

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

// Start the long-running server only when this file is executed directly
// (`npm start` / `node server/server.js`). When Vercel imports the app as a
// serverless function, `app.listen` must NOT run.
if (isDirectRun) {
  app.listen(PORT, async () => {
    console.log(`🚀 BasaMatch API server running at http://localhost:${PORT}`);
    await ensureDatabase();
  });
}

export default app;

