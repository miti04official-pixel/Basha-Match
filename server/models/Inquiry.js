import mongoose from 'mongoose';

const InquirySchema = new mongoose.Schema({
  customId: {
    type: String,
    index: true
  },
  propertyId: {
    type: String,
    required: true
  },
  propertyTitle: {
    type: String,
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  senderEmail: {
    type: String,
    required: true
  },
  senderPhone: {
    type: String,
    default: '+880 1700-000000'
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['inquiry', 'viewing'],
    default: 'inquiry'
  },
  viewingDate: {
    type: String,
    default: null
  },
  viewingTime: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['new', 'replied', 'viewing_scheduled'],
    default: 'new'
  },
  reply: {
    type: String,
    default: null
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

const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);
export default Inquiry;

