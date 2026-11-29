import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';
import { Prisma } from '@prisma/client';

export enum MovementType {
  PURCHASE = 'purchase',
  SALE = 'sale',
  ADJUSTMENT = 'adjustment',
  RETURN = 'return',
  LOSS = 'loss',
}

export interface CreateMovementData {
  productId: string;
  type: MovementType;
  quantity: number;
  unitCost?: number;
  unitPrice?: number;
  referenceType?: string;
  referenceId?: string;
  notes?: string;
  performedBy?: string;
}

export interface StockLevel {
  productId: string;
  productName: string;
  productSku?: string;
  currentStock: number;
  unit: string;
  lastMovementAt?: Date;
}

export interface MovementFilters {
  productId?: string;
  type?: MovementType;
  startDate?: Date;
  endDate?: Date;
  referenceType?: string;
  referenceId?: string;
}

export interface StockAlert {
  productId: string;
  productName: string;
  currentStock: number;
  threshold: number;
  unit: string;
}

export class InventoryService {
  async createMovement(tenantId: string, data: CreateMovementData) {
    try {
      const product = await prisma.product.findFirst({
        where: {
          id: data.productId,
          tenantId,
          deletedAt: null,
        },
      });

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      if (!product.hasStock) {
        throw new Error('PRODUCT_NO_STOCK_TRACKING');
      }

      const quantitySign = this.getQuantitySign(data.type);
      const signedQuantity = quantitySign * Math.abs(data.quantity);

      const movement = await prisma.stockMovement.create({
        data: {
          tenantId,
          productId: data.productId,
          type: data.type,
          quantity: signedQuantity,
          unitCost: data.unitCost ? new Prisma.Decimal(data.unitCost) : null,
          unitPrice: data.unitPrice ? new Prisma.Decimal(data.unitPrice) : null,
          referenceType: data.referenceType,
          referenceId: data.referenceId,
          notes: data.notes,
          performedBy: data.performedBy,
          performedAt: new Date(),
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              unit: true,
            },
          },
        },
      });

      logger.info('Mouvement de stock créé', {
        movementId: movement.id,
        productId: data.productId,
        type: data.type,
        quantity: signedQuantity,
      });

      return movement;
    } catch (error: any) {
      logger.error('Erreur lors de la création du mouvement', { error: error.message });
      throw error;
    }
  }

  async createMovementWithTransaction(
    tenantId: string,
    data: CreateMovementData,
    tx?: Prisma.TransactionClient
  ) {
    const client = tx || prisma;

    const product = await client.product.findFirst({
      where: {
        id: data.productId,
        tenantId,
        deletedAt: null,
      },
    });

    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND');
    }

    if (!product.hasStock) {
      throw new Error('PRODUCT_NO_STOCK_TRACKING');
    }

    const quantitySign = this.getQuantitySign(data.type);
    const signedQuantity = quantitySign * Math.abs(data.quantity);

    const currentStock = await this.getCurrentStock(tenantId, data.productId, client);
    const newStock = currentStock + Number(signedQuantity);

    if (newStock < 0) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    const movement = await client.stockMovement.create({
      data: {
        tenantId,
        productId: data.productId,
        type: data.type,
        quantity: signedQuantity,
        unitCost: data.unitCost ? new Prisma.Decimal(data.unitCost) : null,
        unitPrice: data.unitPrice ? new Prisma.Decimal(data.unitPrice) : null,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
        notes: data.notes,
        performedBy: data.performedBy,
        performedAt: new Date(),
      },
    });

    return movement;
  }

  async getCurrentStock(
    tenantId: string,
    productId: string,
    tx?: Prisma.TransactionClient
  ): Promise<number> {
    const client = tx || prisma;

    const result = await client.stockMovement.aggregate({
      where: {
        tenantId,
        productId,
        deletedAt: null,
      },
      _sum: {
        quantity: true,
      },
    });

    return result._sum.quantity ? Number(result._sum.quantity) : 0;
  }

  async getStockLevels(tenantId: string): Promise<StockLevel[]> {
    try {
      const products = await prisma.product.findMany({
        where: {
          tenantId,
          hasStock: true,
          deletedAt: null,
        },
        select: {
          id: true,
          name: true,
          sku: true,
          unit: true,
        },
      });

      const stockLevels = await Promise.all(
        products.map(async (product) => {
          const currentStock = await this.getCurrentStock(tenantId, product.id);

          const lastMovement = await prisma.stockMovement.findFirst({
            where: {
              tenantId,
              productId: product.id,
              deletedAt: null,
            },
            orderBy: {
              performedAt: 'desc',
            },
            select: {
              performedAt: true,
            },
          });

          return {
            productId: product.id,
            productName: product.name,
            productSku: product.sku || undefined,
            currentStock,
            unit: product.unit,
            lastMovementAt: lastMovement?.performedAt,
          };
        })
      );

      return stockLevels;
    } catch (error: any) {
      logger.error('Erreur lors du calcul des stocks', { error: error.message });
      throw error;
    }
  }

  async getMovementHistory(
    tenantId: string,
    filters: MovementFilters,
    page: number = 1,
    limit: number = 50
  ) {
    try {
      const where: any = {
        tenantId,
        deletedAt: null,
      };

      if (filters.productId) {
        where.productId = filters.productId;
      }

      if (filters.type) {
        where.type = filters.type;
      }

      if (filters.referenceType) {
        where.referenceType = filters.referenceType;
      }

      if (filters.referenceId) {
        where.referenceId = filters.referenceId;
      }

      if (filters.startDate || filters.endDate) {
        where.performedAt = {};
        if (filters.startDate) {
          where.performedAt.gte = filters.startDate;
        }
        if (filters.endDate) {
          where.performedAt.lte = filters.endDate;
        }
      }

      const [movements, total] = await Promise.all([
        prisma.stockMovement.findMany({
          where,
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                unit: true,
              },
            },
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
          orderBy: {
            performedAt: 'desc',
          },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.stockMovement.count({ where }),
      ]);

      return {
        data: movements,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error: any) {
      logger.error('Erreur lors de la récupération des mouvements', { error: error.message });
      throw error;
    }
  }

  async getLowStockAlerts(tenantId: string, threshold: number = 10): Promise<StockAlert[]> {
    try {
      const stockLevels = await this.getStockLevels(tenantId);

      const alerts = stockLevels
        .filter((stock) => stock.currentStock <= threshold)
        .map((stock) => ({
          productId: stock.productId,
          productName: stock.productName,
          currentStock: stock.currentStock,
          threshold,
          unit: stock.unit,
        }));

      return alerts;
    } catch (error: any) {
      logger.error('Erreur lors de la récupération des alertes', { error: error.message });
      throw error;
    }
  }

  async getProductMovements(
    tenantId: string,
    productId: string,
    page: number = 1,
    limit: number = 50
  ) {
    return this.getMovementHistory(tenantId, { productId }, page, limit);
  }

  private getQuantitySign(type: MovementType): number {
    switch (type) {
      case MovementType.PURCHASE:
      case MovementType.RETURN:
      case MovementType.ADJUSTMENT:
        return 1;
      case MovementType.SALE:
      case MovementType.LOSS:
        return -1;
      default:
        return 1;
    }
  }

  async adjustStock(
    tenantId: string,
    productId: string,
    newQuantity: number,
    reason: string,
    performedBy?: string
  ) {
    try {
      const currentStock = await this.getCurrentStock(tenantId, productId);
      const difference = newQuantity - currentStock;

      if (difference === 0) {
        throw new Error('NO_ADJUSTMENT_NEEDED');
      }

      const product = await prisma.product.findFirst({
        where: { id: productId, tenantId, deletedAt: null },
      });

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      if (!product.hasStock) {
        throw new Error('PRODUCT_NO_STOCK_TRACKING');
      }

      const movement = await prisma.stockMovement.create({
        data: {
          tenantId,
          productId,
          type: MovementType.ADJUSTMENT,
          quantity: difference,
          notes: reason,
          performedBy,
          performedAt: new Date(),
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              unit: true,
            },
          },
        },
      });

      logger.info('Stock ajusté', {
        productId,
        oldStock: currentStock,
        newStock: newQuantity,
        difference,
      });

      return movement;
    } catch (error: any) {
      logger.error('Erreur lors de l\'ajustement du stock', { error: error.message });
      throw error;
    }
  }
}

export const inventoryService = new InventoryService();
