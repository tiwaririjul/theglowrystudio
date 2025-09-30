import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    title: String,
    variantSku: String,
    quantity: Number,
    price: Number,
  },
  { _id: false }
);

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
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    items: [orderItemSchema],
    shippingAddress: addressSchema,
    billingAddress: addressSchema,
    subtotal: Number,
    shippingFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: Number,
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending', 'paid', 'failed', 'shipped', 'completed', 'cancelled'], default: 'pending' },
    payment: {
      provider: String,
      providerOrderId: String,
      providerPaymentId: String,
      method: String,
      capturedAt: Date,
    },
  },
  { timestamps: true }
);

export const OrderModel = mongoose.model('Order', orderSchema);







