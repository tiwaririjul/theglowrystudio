import { Router } from 'express';
import mongoose from 'mongoose';

import { ProductModel } from '../../models/Product.model.js';
import {redisClient} from '../../loaders/redis.js';
import { CategoryModel } from '../../models/Category.model.js';



const  router = Router();


router.get("/", async (req, res, next) => {
   res.json({message: "Slug checked successfully"})
})

router.post('/create-product', async (req, res, next) => {

    try {
        const {
            title,
            slug,
            description,
            category,
            tags,
            mainImageUrl,
            variants,
            isActive
          } = req.body;

          if (!title || !slug) {
            return res.status(400).json({
              success: false,
              message: "Title and slug are required fields",
            });
          }

           // ✅ Check if slug already exists (to maintain uniqueness)
    const existingProduct = await ProductModel.findOne({ slug });
    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "Slug already exists. Please choose a different slug.",
      });
    }

       // ✅ Validate variants if provided
    //    if (variants && Array.isArray(variants)) {
    //     for (let variant of variants) {
    //       if (!variant.sku || !variant.price) {
    //         return res.status(400).json({
    //           success: false,
    //           message: "Each variant must have a SKU and a Price",
    //         });
    //       }
    //     }
    //   }

    const newProduct = new ProductModel({
        title,
        slug,
        description,
        category,
        tags,
        mainImageUrl,
        variants,
        isActive,
      });
  
      const savedProduct = await newProduct.save();

      return res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: savedProduct,
      });
  
    } catch (error) {
        console.error("Error creating product:", error);

        return res.status(500).json({
          success: false,
          message: "Internal Server Error",
          error: error.message,
        });
        
    }
});

router.get("/get-products", async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 10, 100); // max limit 100
      const search = req.query.search?.trim() || "";
      const skip = (page - 1) * limit;
  
      const cacheKey = `products:page=${page}:limit=${limit}:search=${search}`;
  
      // ✅ Check cache
      const cachedData = await redisClient.get(cacheKey);
      if (cachedData) {
        return res.status(200).json({
          success: true,
          source: "cache",
          ...JSON.parse(cachedData),
        });
      }
  
      // ✅ Build query
      let query = { isActive: true };
  
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { "variants.sku": { $regex: search, $options: "i" } }
        ];
      }
      
  
      // ✅ Fetch products
      const [products, totalCount] = await Promise.all([
        ProductModel.find(query)
          .skip(skip)
          .limit(limit)
          .lean() // faster response, no mongoose overhead
          .exec(),
        ProductModel.countDocuments(query),
      ]);
  
      const totalPages = Math.ceil(totalCount / limit);
  
      const responseData = {
        success: true,
        source: "mongodb",
        data: products,
        pagination: {
          total: totalCount,
          page,
          limit,
          totalPages,
        },
      };
  
      // ✅ Store in cache with 20 min TTL
      await redisClient.set(cacheKey, JSON.stringify(responseData), "EX", 60 * 20);
  
      return res.status(200).json(responseData);
    } catch (error) {
      console.error("Error fetching products:", error);
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
});


router.get("/get-product-by-slug/:slug", async (req, res) => {
  try {
    const rawSlug = req.params.slug || "";
    const slug = decodeURIComponent(rawSlug).trim().toLowerCase();

    // ✅ Validate slug (adjust the regex if your slugs allow more chars)
    if (!slug || slug.length > 200 || /[^a-z0-9-]/.test(slug)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product slug",
      });
    }

    const cacheKey = `product:slug:${slug}`;

    // ✅ Check in Redis
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      return res.status(200).json({
        success: true,
        source: "cache",
        data: JSON.parse(cachedData),
      });
    }

    // ✅ Fetch from MongoDB
    const product = await ProductModel.findOne({ slug })
      .lean()
      .populate("category", "name") // optional
      .exec();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ✅ Store in Redis with 20 min TTL
    await redisClient.set(cacheKey, JSON.stringify(product), "EX", 60 * 20);

    return res.status(200).json({
      success: true,
      source: "mongodb",
      data: product,
    });
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});


router.get("/get-product-by-id/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
  
      // ✅ Validate ObjectId
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }
  
      const cacheKey = `product:${id}`;
  
      // ✅ Check in Redis
      const cachedData = await redisClient.get(cacheKey);
      if (cachedData) {
        return res.status(200).json({
          success: true,
          source: "cache",
          data: JSON.parse(cachedData),
        });
      }
  
      // ✅ Fetch from MongoDB
      const product = await ProductModel.findById(id)
        .lean()
        .populate("category", "name") // optional, fetch category name
        .exec();
  
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }
  
      // ✅ Store in Redis with 20 min TTL
      await redisClient.set(cacheKey, JSON.stringify(product), "EX", 60 * 20);
  
      return res.status(200).json({
        success: true,
        source: "mongodb",
        data: product,
      });
    } catch (error) {
      console.error("Error fetching product by ID:", error);
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
});



 router.get("/catalog/sections", async (req, res) => {
  try {
    const categoryPage = Math.max(parseInt(req.query.categoryPage) || 1, 1);
    const categoryLimit = Math.min(parseInt(req.query.categoryLimit) || 5, 100);
    const perCategoryLimit = Math.min(parseInt(req.query.perCategoryLimit) || 8, 100);

    // optional: restrict to certain category ids (CSV)
    const idsCsv = (req.query.categoryIds || "").trim();
    let categoryIds = null;
    if (idsCsv) {
      categoryIds = idsCsv
        .split(",")
        .map((s) => s.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
      if (!categoryIds.length) {
        return res.status(400).json({ success: false, message: "Invalid categoryIds" });
      }
    }

    const match = { isActive: true };
    if (categoryIds) match._id = { $in: categoryIds };

    // cache key
    const cacheKey = `catalog:sections:page=${categoryPage}:limit=${categoryLimit}:perCat=${perCategoryLimit}:ids=${idsCsv || "all"}`;

    if (redisClient) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return res.status(200).json({ success: true, source: "cache", ...JSON.parse(cached) });
      }
    }

    // total categories (for pagination)
    const totalCategories = await CategoryModel.countDocuments(match);

    // aggregate: categories (paged) + products per category (limited) + productTotal count
    const catSkip = (categoryPage - 1) * categoryLimit;
    const sections = await CategoryModel.aggregate([
      { $match: match },
      { $sort: { sortOrder: 1, createdAt: -1 } },
      { $skip: catSkip },
      { $limit: categoryLimit },
      {
        $project: {
          name: 1,
          slug: 1,
          description: 1,
          bannerImageUrl: 1,
        },
      },
      {
        $lookup: {
          from: "products",
          let: { catId: "$_id" },
          pipeline: [
            { $match: {
              $expr: { $and: [
                { $eq: ["$category", "$$catId"] },
                { $eq: ["$isActive", true] }
              ] }
            }},
            { $sort: { createdAt: -1 } },
            { $limit: perCategoryLimit },
            // trim product fields you actually need on the card
            { $project: {
              _id: 1, title: 1, slug: 1, description: 1,
              mainImageUrl: 1, variants: 1, createdAt: 1
            } }
          ],
          as: "products"
        }
      },
      {
        // separate count of all active products in this category
        $lookup: {
          from: "products",
          let: { catId: "$_id" },
          pipeline: [
            { $match: {
              $expr: { $and: [
                { $eq: ["$category", "$$catId"] },
                { $eq: ["$isActive", true] }
              ] }
            }},
            { $count: "count" }
          ],
          as: "pc"
        }
      },
      { $addFields: { productTotal: { $ifNull: [ { $arrayElemAt: ["$pc.count", 0] }, 0 ] } } },
      { $project: { pc: 0 } }
    ]).exec();

    const payload = {
      success: true,
      source: "mongodb",
      data: sections.map(s => ({
        category: {
          _id: s._id,
          name: s.name,
          slug: s.slug,
          description: s.description || "",
          bannerImageUrl: s.bannerImageUrl || ""
        },
        products: s.products,
        productPagination: {
          total: s.productTotal,
          limit: perCategoryLimit
        }
      })),
      pagination: {
        categoriesTotal: totalCategories,
        page: categoryPage,
        limit: categoryLimit,
        totalPages: Math.max(1, Math.ceil(totalCategories / categoryLimit))
      }
    };

    if (redisClient) {
      await redisClient.set(cacheKey, JSON.stringify(payload), "EX", 60 * 20);
    }
    return res.status(200).json(payload);
  } catch (err) {
    console.error("Error building catalog sections:", err);
    return res.status(500).json({ success: false, message: "Internal Server Error", error: err.message });
  }
});

  
  

export default router;