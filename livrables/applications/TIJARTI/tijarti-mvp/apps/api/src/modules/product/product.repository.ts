import { prisma } from '../../config/database';
import { Prisma } from '@prisma/client';
import { CreateProductData, UpdateProductData } from '@tijarti/shared';

export class ProductRepository {
  async findById(id: string, tenantId: string) {
    return await prisma.product.findFirst({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      include: {
        category: true,
      },
    });
  }

  async findMany(
    tenantId: string,
    filters: {
      search?: string;
      category_id?: string;
      has_stock?: boolean;
      cursor?: string;
      limit?: number;
    }
  ) {
    const { search, category_id, has_stock, cursor, limit = 20 } = filters;

    const where: Prisma.ProductWhereInput = {
      tenant_id: tenantId,
      deleted_at: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(category_id && { category_id }),
      ...(has_stock !== undefined && { has_stock }),
    };

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: { created_at: 'desc' },
      take: limit + 1,
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
    });

    const hasNextPage = products.length > limit;
    const items = hasNextPage ? products.slice(0, -1) : products;

    return {
      items,
      next_cursor: hasNextPage ? items[items.length - 1]?.id : null,
      has_next_page: hasNextPage,
    };
  }

  async create(tenantId: string, data: CreateProductData) {
    return await prisma.product.create({
      data: {
        ...data,
        tenant_id: tenantId,
      },
      include: {
        category: true,
      },
    });
  }

  async update(id: string, tenantId: string, data: UpdateProductData) {
    return await prisma.product.update({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      data,
      include: {
        category: true,
      },
    });
  }

  async softDelete(id: string, tenantId: string) {
    return await prisma.product.update({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      data: {
        deleted_at: new Date(),
      },
    });
  }

  async countByCategory(tenantId: string, categoryId: string): Promise<number> {
    return await prisma.product.count({
      where: {
        tenant_id: tenantId,
        category_id: categoryId,
        deleted_at: null,
      },
    });
  }

  async findBySku(sku: string, tenantId: string) {
    return await prisma.product.findFirst({
      where: {
        sku,
        tenant_id: tenantId,
        deleted_at: null,
      },
    });
  }

  async findCategories(tenantId: string) {
    return await prisma.productCategory.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findCategoryById(id: string, tenantId: string) {
    return await prisma.productCategory.findFirst({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
    });
  }

  async createCategory(tenantId: string, data: { name: string; parent_id?: string }) {
    return await prisma.productCategory.create({
      data: {
        ...data,
        tenant_id: tenantId,
      },
    });
  }

  async updateCategory(id: string, tenantId: string, data: { name?: string; parent_id?: string }) {
    return await prisma.productCategory.update({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      data,
    });
  }

  async deleteCategoryById(id: string, tenantId: string) {
    return await prisma.productCategory.update({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}

export const productRepository = new ProductRepository();
