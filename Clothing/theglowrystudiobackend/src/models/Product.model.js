import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true },
    price: { type: Number, required: true },
    compareAtPrice: Number,
    stock: { type: Number, default: 0 },
    attributes: { type: Map, of: String },
    images: [String],
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
    tags: [String],
    mainImageUrl: String,
    variants: [variantSchema],
    isActive: { type: Boolean, default: true }, 
  },
  { timestamps: true }
);

// productSchema indexes
productSchema.index({ title: "text", description: "text", "variants.sku": "text" });
// Category ke liye index already diya hua hai
// productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ isActive: 1 });

export const ProductModel = mongoose.model('Product', productSchema);







