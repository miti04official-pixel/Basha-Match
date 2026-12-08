import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  plainPasswordForTesting: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['renter', 'owner'],
    default: 'renter'
  },
  phone: {
    type: String,
    default: '+880 1700-000000'
  },
  city: {
    type: String,
    default: 'Khulna, Bangladesh'
  },
  bio: {
    type: String,
    default: ''
  },
  verified: {
    type: Boolean,
    default: true
  },
  memberSince: {
    type: String,
    default: '2024'
  },
  preferences: {
    location: { type: String, default: 'Khulna City' },
    budget: { type: String, default: '৳6,000 – ৳15,000 / month' },
    property: { type: String, default: 'Apartment • 2+ bedrooms' },
    amenities: { type: String, default: 'Parking • Balcony • Wifi' }
  },
  savedProperties: {
    type: [String],
    default: []
  },
  activeListingsCount: {
    type: Number,
    default: 0
  },
  inquiriesCount: {
    type: Number,
    default: 0
  },
  responseRate: {
    type: String,
    default: '92%'
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      delete ret.password;
      delete ret.plainPasswordForTesting;
      return ret;
    }
  }
});

// Method to verify password
UserSchema.methods.comparePassword = async function (candidatePassword) {
  if (this.password.startsWith('$2a$') || this.password.startsWith('$2b$')) {
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    if (!isMatch && this.plainPasswordForTesting === candidatePassword) {
      return true;
    }
    return isMatch;
  }
  return this.password === candidatePassword;
};

const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;

