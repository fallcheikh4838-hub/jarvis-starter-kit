import { Router } from 'express';
import { productController } from './product.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { authMiddleware } from '../../middleware/auth.middleware';
import { createProductSchema, updateProductSchema, createCategorySchema } from '@tijarti/shared';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  productController.getProducts.bind(productController)
);

router.get(
  '/search',
  productController.searchProducts.bind(productController)
);

router.get(
  '/:id',
  productController.getProductById.bind(productController)
);

router.post(
  '/',
  validateBody(createProductSchema),
  productController.createProduct.bind(productController)
);

router.patch(
  '/:id',
  validateBody(updateProductSchema),
  productController.updateProduct.bind(productController)
);

router.delete(
  '/:id',
  productController.deleteProduct.bind(productController)
);

router.get(
  '/categories/all',
  productController.getCategories.bind(productController)
);

router.get(
  '/categories/:id',
  productController.getCategoryById.bind(productController)
);

router.post(
  '/categories',
  validateBody(createCategorySchema),
  productController.createCategory.bind(productController)
);

router.patch(
  '/categories/:id',
  validateBody(createCategorySchema.partial()),
  productController.updateCategory.bind(productController)
);

router.delete(
  '/categories/:id',
  productController.deleteCategory.bind(productController)
);

export default router;
