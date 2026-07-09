import { productRepository } from './product.repository';
import { CreateProductData, UpdateProductData, Product, ProductCategory } from '@tijarti/shared';
import { logger } from '../../utils/logger';

export class ProductService {
  async getProducts(
    tenantId: string,
    filters: {
      search?: string;
      category_id?: string;
      has_stock?: boolean;
      cursor?: string;
      limit?: number;
    }
  ) {
    try {
      return await productRepository.findMany(tenantId, filters);
    } catch (error: any) {
      logger.error('Erreur lors de la récupération des produits', { error: error.message });
      throw error;
    }
  }

  async getProductById(id: string, tenantId: string): Promise<Product | null> {
    try {
      const product = await productRepository.findById(id, tenantId);

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      return product as Product;
    } catch (error: any) {
      logger.error('Erreur lors de la récupération du produit', { error: error.message, productId: id });
      throw error;
    }
  }

  async createProduct(tenantId: string, data: CreateProductData): Promise<Product> {
    try {
      if (data.sku) {
        const existingProduct = await productRepository.findBySku(data.sku, tenantId);
        if (existingProduct) {
          throw new Error('DUPLICATE_SKU');
        }
      }

      if (data.category_id) {
        const category = await productRepository.findCategoryById(data.category_id, tenantId);
        if (!category) {
          throw new Error('CATEGORY_NOT_FOUND');
        }
      }

      const product = await productRepository.create(tenantId, data);

      logger.info('Produit créé', { productId: product.id, tenantId });

      return product as Product;
    } catch (error: any) {
      logger.error('Erreur lors de la création du produit', { error: error.message });
      throw error;
    }
  }

  async updateProduct(id: string, tenantId: string, data: UpdateProductData): Promise<Product> {
    try {
      const existingProduct = await productRepository.findById(id, tenantId);
      if (!existingProduct) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      if (data.sku && data.sku !== existingProduct.sku) {
        const duplicateSku = await productRepository.findBySku(data.sku, tenantId);
        if (duplicateSku) {
          throw new Error('DUPLICATE_SKU');
        }
      }

      if (data.category_id) {
        const category = await productRepository.findCategoryById(data.category_id, tenantId);
        if (!category) {
          throw new Error('CATEGORY_NOT_FOUND');
        }
      }

      const product = await productRepository.update(id, tenantId, data);

      logger.info('Produit mis à jour', { productId: id, tenantId });

      return product as Product;
    } catch (error: any) {
      logger.error('Erreur lors de la mise à jour du produit', { error: error.message, productId: id });
      throw error;
    }
  }

  async deleteProduct(id: string, tenantId: string): Promise<void> {
    try {
      const product = await productRepository.findById(id, tenantId);
      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      await productRepository.softDelete(id, tenantId);

      logger.info('Produit supprimé (soft delete)', { productId: id, tenantId });
    } catch (error: any) {
      logger.error('Erreur lors de la suppression du produit', { error: error.message, productId: id });
      throw error;
    }
  }

  async searchProducts(tenantId: string, query: string, limit = 20) {
    try {
      return await productRepository.findMany(tenantId, {
        search: query,
        limit,
      });
    } catch (error: any) {
      logger.error('Erreur lors de la recherche de produits', { error: error.message, query });
      throw error;
    }
  }

  async getCategories(tenantId: string): Promise<ProductCategory[]> {
    try {
      return await productRepository.findCategories(tenantId);
    } catch (error: any) {
      logger.error('Erreur lors de la récupération des catégories', { error: error.message });
      throw error;
    }
  }

  async getCategoryById(id: string, tenantId: string): Promise<ProductCategory | null> {
    try {
      const category = await productRepository.findCategoryById(id, tenantId);

      if (!category) {
        throw new Error('CATEGORY_NOT_FOUND');
      }

      return category as ProductCategory;
    } catch (error: any) {
      logger.error('Erreur lors de la récupération de la catégorie', { error: error.message, categoryId: id });
      throw error;
    }
  }

  async createCategory(tenantId: string, data: { name: string; parent_id?: string }): Promise<ProductCategory> {
    try {
      if (data.parent_id) {
        const parentCategory = await productRepository.findCategoryById(data.parent_id, tenantId);
        if (!parentCategory) {
          throw new Error('PARENT_CATEGORY_NOT_FOUND');
        }
      }

      const category = await productRepository.createCategory(tenantId, data);

      logger.info('Catégorie créée', { categoryId: category.id, tenantId });

      return category as ProductCategory;
    } catch (error: any) {
      logger.error('Erreur lors de la création de la catégorie', { error: error.message });
      throw error;
    }
  }

  async updateCategory(id: string, tenantId: string, data: { name?: string; parent_id?: string }): Promise<ProductCategory> {
    try {
      const existingCategory = await productRepository.findCategoryById(id, tenantId);
      if (!existingCategory) {
        throw new Error('CATEGORY_NOT_FOUND');
      }

      if (data.parent_id) {
        if (data.parent_id === id) {
          throw new Error('CANNOT_SET_SELF_AS_PARENT');
        }
        const parentCategory = await productRepository.findCategoryById(data.parent_id, tenantId);
        if (!parentCategory) {
          throw new Error('PARENT_CATEGORY_NOT_FOUND');
        }
      }

      const category = await productRepository.updateCategory(id, tenantId, data);

      logger.info('Catégorie mise à jour', { categoryId: id, tenantId });

      return category as ProductCategory;
    } catch (error: any) {
      logger.error('Erreur lors de la mise à jour de la catégorie', { error: error.message, categoryId: id });
      throw error;
    }
  }

  async deleteCategory(id: string, tenantId: string): Promise<void> {
    try {
      const category = await productRepository.findCategoryById(id, tenantId);
      if (!category) {
        throw new Error('CATEGORY_NOT_FOUND');
      }

      const productCount = await productRepository.countByCategory(tenantId, id);
      if (productCount > 0) {
        throw new Error('CATEGORY_HAS_PRODUCTS');
      }

      await productRepository.deleteCategoryById(id, tenantId);

      logger.info('Catégorie supprimée', { categoryId: id, tenantId });
    } catch (error: any) {
      logger.error('Erreur lors de la suppression de la catégorie', { error: error.message, categoryId: id });
      throw error;
    }
  }
}

export const productService = new ProductService();
