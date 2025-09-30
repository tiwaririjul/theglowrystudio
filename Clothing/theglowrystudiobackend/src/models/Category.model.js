  import mongoose from 'mongoose';

  const categorySchema = new mongoose.Schema(
    {
      name: { type: String, required: true, unique: true },
      slug: { type: String, required: true, unique: true },
      description: String,
      bannerImageUrl: String,
      isActive: { type: Boolean, default: true },
      sortOrder: { type: Number, default: 0 },
    },
    { timestamps: true }
  );

  // categorySchema.index({ name: 1 });
  // categorySchema.index({ slug: 1 }, { unique: true });
  categorySchema.index({ isActive: 1 });

  export const CategoryModel = mongoose.model('Category', categorySchema);







