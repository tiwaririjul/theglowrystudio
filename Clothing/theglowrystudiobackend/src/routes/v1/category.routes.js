import { Router } from 'express';
// import { CategoryModel } from '../../models/Category.model.js';
import {CategoryModel} from '../../models/Category.model.js';
import mongoose from 'mongoose';

const router = Router();

/**
 * @route POST /create-category
 * @desc Create a new category
 * @access Public (later can add auth)
 */
router.post("/create-category", async (req, res, next) => {
  try {
    let { name, slug, description, bannerImageUrl, isActive, sortOrder } = req.body;

    // ✅ Validation
    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: "Name and slug are required fields",
      });
    }

    name = name.trim();
    slug = slug.trim();

    // ✅ Check for duplicate slug or name
    const existing = await CategoryModel.findOne({
      $or: [{ slug }, { name }]
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Category with this name or slug already exists",
      });
    }

    // ✅ Create category
    const newCategory = new CategoryModel({
      name,
      slug,
      description,
      bannerImageUrl,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
    });

    const savedCategory = await newCategory.save();

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: savedCategory,
    });

  } catch (error) {
    console.error("Error creating category:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

/**
 * @route GET /get-categories
 * @desc Fetch all categories
 * @access Public
 */
router.get("/get-categories", async (req, res, next) => {
  try {
    // Optional: pagination or active filter
    const categories = await CategoryModel.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 }) // sort by sortOrder then name
      .lean();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

export default router;
