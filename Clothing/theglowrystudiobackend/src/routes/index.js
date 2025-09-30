import { Router } from 'express';
import authRoutes from './v1/auth.routes.js';
import productRoutes from './v1/product.routes.js';
import categoryRoutes from './v1/category.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use("/products" , productRoutes);
router.use("/category" , categoryRoutes);


export default router;







