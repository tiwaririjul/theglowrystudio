import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    fullName: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'IN' },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    phone: { type: String, index: true, unique: true, sparse: true },
    email: { type: String, index: true, unique: true, sparse: true },
    name: String,
    avatarUrl: String,
    oauth: {
      googleId: { type: String, index: true, sparse: true },
      facebookId: { type: String, index: true, sparse: true },
    },
    addresses: [addressSchema],
  },
  { timestamps: true }
);

export const UserModel = mongoose.model('User', userSchema);







