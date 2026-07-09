import { Request, Response, NextFunction } from 'express';
import { productService } from './product.service';
import { successResponse, errorResponse } from '../../utils/response';
import { logger } from '../../utils/logger';

export class ProductController {
  async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { search, category_id, has_stock, cursor, limit } = req.query;

      const result = await productService.getProducts(tenantId, {
        search: search as string | undefined,
        category_id: category_id as string | undefined,
        has_stock: has_stock === 'true' ? true : has_stock === 'false' ? false : undefined,
        cursor: cursor as string | undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });

      return successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const product = await productService.getProductById(id, tenantId);

      return successResponse(res, product);
    } catch (error: any) {
      if (error.message === 'PRODUCT_NOT_FOUND') {
        return errorResponse(res, 'PRODUCT_NOT_FOUND', 'Produit non trouvé', 404);
      }
      next(error);
    }
  }

  async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;

      const product = await productService.createProduct(tenantId, req.body);

      logger.info('Produit créé avec succès', { productId: product.id });

      return successResponse(res, product, 201);
    } catch (error: any) {
      if (error.message === 'DUPLICATE_SKU') {
        return errorResponse(res, 'DUPLICATE_SKU', 'Ce SKU est déjà utilisé', 409);
      }
      if (error.message === 'CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'CATEGORY_NOT_FOUND', 'Catégorie non trouvée', 404);
      }
      next(error);
    }
  }

  async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const product = await productService.updateProduct(id, tenantId, req.body);

      logger.info('Produit mis à jour avec succès', { productId: id });

      return successResponse(res, product);
    } catch (error: any) {
      if (error.message === 'PRODUCT_NOT_FOUND') {
        return errorResponse(res, 'PRODUCT_NOT_FOUND', 'Produit non trouvé', 404);
      }
      if (error.message === 'DUPLICATE_SKU') {
        return errorResponse(res, 'DUPLICATE_SKU', 'Ce SKU est déjà utilisé', 409);
      }
      if (error.message === 'CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'CATEGORY_NOT_FOUND', 'Catégorie non trouvée', 404);
      }
      next(error);
    }
  }

  async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      await productService.deleteProduct(id, tenantId);

      logger.info('Produit supprimé avec succès', { productId: id });

      return successResponse(res, { message: 'Produit supprimé avec succès' });
    } catch (error: any) {
      if (error.message === 'PRODUCT_NOT_FOUND') {
        return errorResponse(res, 'PRODUCT_NOT_FOUND', 'Produit non trouvé', 404);
      }
      next(error);
    }
  }

  async searchProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { q, limit } = req.query;

      if (!q || typeof q !== 'string') {
        return errorResponse(res, 'INVALID_QUERY', 'Le paramètre de recherche est requis', 400);
      }

      const result = await productService.searchProducts(
        tenantId,
        q,
        limit ? parseInt(limit as string, 10) : undefined
      );

      return successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;

      const categories = await productService.getCategories(tenantId);

      return successResponse(res, categories);
    } catch (error) {
      next(error);
    }
  }

  async getCategoryById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const category = await productService.getCategoryById(id, tenantId);

      return successResponse(res, category);
    } catch (error: any) {
      if (error.message === 'CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'CATEGORY_NOT_FOUND', 'Catégorie non trouvée', 404);
      }
      next(error);
    }
  }

  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;

      const category = await productService.createCategory(tenantId, req.body);

      logger.info('Catégorie créée avec succès', { categoryId: category.id });

      return successResponse(res, category, 201);
    } catch (error: any) {
      if (error.message === 'PARENT_CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'PARENT_CATEGORY_NOT_FOUND', 'Catégorie parente non trouvée', 404);
      }
      next(error);
    }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const category = await productService.updateCategory(id, tenantId, req.body);

      logger.info('Catégorie mise à jour avec succès', { categoryId: id });

      return successResponse(res, category);
    } catch (error: any) {
      if (error.message === 'CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'CATEGORY_NOT_FOUND', 'Catégorie non trouvée', 404);
      }
      if (error.message === 'PARENT_CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'PARENT_CATEGORY_NOT_FOUND', 'Catégorie parente non trouvée', 404);
      }
      if (error.message === 'CANNOT_SET_SELF_AS_PARENT') {
        return errorResponse(res, 'CANNOT_SET_SELF_AS_PARENT', 'Une catégorie ne peut pas être sa propre parente', 400);
      }
      next(error);
    }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      await productService.deleteCategory(id, tenantId);

      logger.info('Catégorie supprimée avec succès', { categoryId: id });

      return successResponse(res, { message: 'Catégorie supprimée avec succès' });
    } catch (error: any) {
      if (error.message === 'CATEGORY_NOT_FOUND') {
        return errorResponse(res, 'CATEGORY_NOT_FOUND', 'Catégorie non trouvée', 404);
      }
      if (error.message === 'CATEGORY_HAS_PRODUCTS') {
        return errorResponse(res, 'CATEGORY_HAS_PRODUCTS', 'Impossible de supprimer une catégorie contenant des produits', 400);
      }
      next(error);
    }
  }
}

export const productController = new ProductController();
