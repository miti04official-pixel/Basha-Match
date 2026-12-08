import mongoose from 'mongoose';

const PropertySchema = new mongoose.Schema({
  customId: {
    type: String,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  fullLocation: {
    type: String,
    trim: true
  },
  propertyType: {
    type: String,
    default: 'Apartment'
  },
  rent: {
    type: Number,
    required: true
  },
  bedrooms: {
    type: Number,
    default: 2
  },
  bathrooms: {
    type: Number,
    default: 2
  },
  size: {
    type: String,
    default: '1,100 sq ft'
  },
  availableFrom: {
    type: String,
    default: 'Immediate'
  },
  verified: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    default: ''
  },
  amenities: {
    type: [String],
    default: ['Parking', 'Balcony', 'Wifi', 'Kitchen', 'Security']
  },
  photos: {
    type: [String],
    default: []
  },
  details: {
    parking: { type: String, default: 'Covered parking' },
    wifi: { type: String, default: 'High-speed internet' },
    kitchen: { type: String, default: 'Modern kitchen' },
    security: { type: String, default: '24/7 security' }
  },
  owner: {
    name: { type: String, default: 'Property Owner' },
    phone: { type: String, default: '+880 1700-000000' },
    email: { type: String, default: 'owner@basamatch.com' }
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret.customId || ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const Property = mongoose.models.Property || mongoose.model('Property', PropertySchema);
export default Property;

