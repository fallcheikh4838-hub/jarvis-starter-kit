import { prisma } from '../../utils/prisma';
import { logger } from '../../utils/logger';
import { Decimal } from '@prisma/client/runtime/library';

export interface CreateSaleItemData {
  product_id: string;
  quantity: number;
  unit_price: number;
  unit_cost?: number;
}

export interface CreateSaleData {
  customer_id?: string;
  items: CreateSaleItemData[];
  payment_method?: string;
  paid_amount?: number;
  notes?: string;
  sold_by?: string;
}

export interface SaleFilters {
  customer_id?: string;
  status?: string;
  start_date?: Date;
  end_date?: Date;
  search?: string;
  cursor?: string;
  limit?: number;
}

export interface SaleStats {
  total_revenue: number;
  total_cost: number;
  total_profit: number;
  profit_margin: number;
  total_sales: number;
  pending_amount: number;
  top_products: Array<{
    product_id: string;
    product_name: string;
    total_quantity: number;
    total_revenue: number;
  }>;
}

export class SaleService {
  async generateInvoiceNumber(tenantId: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');

    const prefix = `INV-${year}${month}`;

    const lastSale = await prisma.sale.findFirst({
      where: {
        tenant_id: tenantId,
        invoice_number: {
          startsWith: prefix,
        },
      },
      orderBy: {
        invoice_number: 'desc',
      },
    });

    let sequence = 1;
    if (lastSale) {
      const lastSequence = parseInt(lastSale.invoice_number.split('-').pop() || '0', 10);
      sequence = lastSequence + 1;
    }

    return `${prefix}-${String(sequence).padStart(4, '0')}`;
  }

  async calculateItemSubtotal(quantity: number, unitPrice: number): Promise<number> {
    return quantity * unitPrice;
  }

  async calculateTotalAmount(items: CreateSaleItemData[]): Promise<number> {
    return items.reduce((total, item) => {
      return total + (item.quantity * item.unit_price);
    }, 0);
  }

  async determineSaleStatus(totalAmount: number, paidAmount: number): Promise<string> {
    if (paidAmount >= totalAmount) return 'paid';
    if (paidAmount > 0) return 'partial';
    return 'pending';
  }

  async getSales(tenantId: string, filters: SaleFilters) {
    try {
      const {
        customer_id,
        status,
        start_date,
        end_date,
        search,
        cursor,
        limit = 50,
      } = filters;

      const where: any = {
        tenant_id: tenantId,
        deleted_at: null,
      };

      if (customer_id) {
        where.customer_id = customer_id;
      }

      if (status) {
        where.status = status;
      }

      if (start_date || end_date) {
        where.sold_at = {};
        if (start_date) {
          where.sold_at.gte = start_date;
        }
        if (end_date) {
          where.sold_at.lte = end_date;
        }
      }

      if (search) {
        where.OR = [
          { invoice_number: { contains: search, mode: 'insensitive' } },
          { notes: { contains: search, mode: 'insensitive' } },
          { customer: { name: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const sales = await prisma.sale.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
          items: {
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
          },
          soldByUser: {
            select: {
              id: true,
              full_name: true,
            },
          },
        },
        orderBy: {
          sold_at: 'desc',
        },
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor ? { id: cursor } : undefined,
      });

      const hasMore = sales.length === limit;
      const nextCursor = hasMore ? sales[sales.length - 1].id : null;

      return {
        data: sales,
        pagination: {
          next_cursor: nextCursor,
          has_more: hasMore,
        },
      };
    } catch (error: any) {
      logger.error('Erreur lors de la récupération des ventes', { error: error.message });
      throw error;
    }
  }

  async getSaleById(id: string, tenantId: string) {
    try {
      const sale = await prisma.sale.findFirst({
        where: {
          id,
          tenant_id: tenantId,
          deleted_at: null,
        },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
          payments: {
            orderBy: {
              received_at: 'desc',
            },
          },
          soldByUser: {
            select: {
              id: true,
              full_name: true,
              email: true,
            },
          },
        },
      });

      if (!sale) {
        throw new Error('SALE_NOT_FOUND');
      }

      return sale;
    } catch (error: any) {
      logger.error('Erreur lors de la récupération de la vente', { error: error.message, saleId: id });
      throw error;
    }
  }

  async createSale(tenantId: string, data: CreateSaleData) {
    try {
      if (!data.items || data.items.length === 0) {
        throw new Error('SALE_ITEMS_REQUIRED');
      }

      if (data.customer_id) {
        const customer = await prisma.customer.findFirst({
          where: {
            id: data.customer_id,
            tenant_id: tenantId,
            deleted_at: null,
          },
        });

        if (!customer) {
          throw new Error('CUSTOMER_NOT_FOUND');
        }
      }

      for (const item of data.items) {
        const product = await prisma.product.findFirst({
          where: {
            id: item.product_id,
            tenant_id: tenantId,
            deleted_at: null,
          },
        });

        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND: ${item.product_id}`);
        }

        if (item.quantity <= 0) {
          throw new Error('INVALID_QUANTITY');
        }

        if (item.unit_price < 0) {
          throw new Error('INVALID_UNIT_PRICE');
        }
      }

      const invoiceNumber = await this.generateInvoiceNumber(tenantId);
      const totalAmount = await this.calculateTotalAmount(data.items);
      const paidAmount = data.paid_amount || 0;
      const status = await this.determineSaleStatus(totalAmount, paidAmount);

      const sale = await prisma.$transaction(async (tx) => {
        const createdSale = await tx.sale.create({
          data: {
            tenant_id: tenantId,
            invoice_number: invoiceNumber,
            customer_id: data.customer_id,
            total_amount: new Decimal(totalAmount),
            paid_amount: new Decimal(paidAmount),
            status,
            payment_method: data.payment_method,
            notes: data.notes,
            sold_by: data.sold_by,
          },
          include: {
            customer: true,
            soldByUser: {
              select: {
                id: true,
                full_name: true,
              },
            },
          },
        });

        const saleItems = [];
        for (const item of data.items) {
          const subtotal = await this.calculateItemSubtotal(item.quantity, item.unit_price);

          const saleItem = await tx.saleItem.create({
            data: {
              sale_id: createdSale.id,
              product_id: item.product_id,
              quantity: new Decimal(item.quantity),
              unit_price: new Decimal(item.unit_price),
              unit_cost: item.unit_cost ? new Decimal(item.unit_cost) : null,
              subtotal: new Decimal(subtotal),
            },
            include: {
              product: true,
            },
          });

          saleItems.push(saleItem);

          const product = await tx.product.findUnique({
            where: { id: item.product_id },
          });

          if (product && product.has_stock) {
            await tx.stockMovement.create({
              data: {
                tenant_id: tenantId,
                product_id: item.product_id,
                type: 'sale',
                quantity: new Decimal(-item.quantity),
                unit_cost: item.unit_cost ? new Decimal(item.unit_cost) : null,
                unit_price: new Decimal(item.unit_price),
                reference_type: 'sale',
                reference_id: createdSale.id,
                performed_by: data.sold_by,
              },
            });
          }
        }

        if (paidAmount > 0) {
          await tx.payment.create({
            data: {
              tenant_id: tenantId,
              sale_id: createdSale.id,
              customer_id: data.customer_id,
              amount: new Decimal(paidAmount),
              method: data.payment_method || 'cash',
              received_by: data.sold_by,
            },
          });
        }

        return {
          ...createdSale,
          items: saleItems,
        };
      });

      logger.info('Vente créée avec succès', { saleId: sale.id, invoiceNumber, tenantId });

      return sale;
    } catch (error: any) {
      logger.error('Erreur lors de la création de la vente', { error: error.message });
      throw error;
    }
  }

  async updateSaleStatus(id: string, tenantId: string, status: string) {
    try {
      const validStatuses = ['pending', 'paid', 'partial', 'cancelled'];
      if (!validStatuses.includes(status)) {
        throw new Error('INVALID_STATUS');
      }

      const sale = await prisma.sale.findFirst({
        where: {
          id,
          tenant_id: tenantId,
          deleted_at: null,
        },
      });

      if (!sale) {
        throw new Error('SALE_NOT_FOUND');
      }

      if (sale.status === 'cancelled' && status !== 'cancelled') {
        throw new Error('CANNOT_UPDATE_CANCELLED_SALE');
      }

      const updatedSale = await prisma.sale.update({
        where: { id },
        data: { status },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      logger.info('Statut de la vente mis à jour', { saleId: id, status, tenantId });

      return updatedSale;
    } catch (error: any) {
      logger.error('Erreur lors de la mise à jour du statut', { error: error.message, saleId: id });
      throw error;
    }
  }

  async addPayment(saleId: string, tenantId: string, paymentData: {
    amount: number;
    method: string;
    reference?: string;
    notes?: string;
    received_by?: string;
  }) {
    try {
      const sale = await prisma.sale.findFirst({
        where: {
          id: saleId,
          tenant_id: tenantId,
          deleted_at: null,
        },
      });

      if (!sale) {
        throw new Error('SALE_NOT_FOUND');
      }

      if (sale.status === 'cancelled') {
        throw new Error('CANNOT_ADD_PAYMENT_TO_CANCELLED_SALE');
      }

      const remainingAmount = Number(sale.total_amount) - Number(sale.paid_amount);
      if (paymentData.amount > remainingAmount) {
        throw new Error('PAYMENT_EXCEEDS_REMAINING_AMOUNT');
      }

      const result = await prisma.$transaction(async (tx) => {
        const payment = await tx.payment.create({
          data: {
            tenant_id: tenantId,
            sale_id: saleId,
            customer_id: sale.customer_id,
            amount: new Decimal(paymentData.amount),
            method: paymentData.method,
            reference: paymentData.reference,
            notes: paymentData.notes,
            received_by: paymentData.received_by,
          },
        });

        const newPaidAmount = Number(sale.paid_amount) + paymentData.amount;
        const newStatus = await this.determineSaleStatus(Number(sale.total_amount), newPaidAmount);

        const updatedSale = await tx.sale.update({
          where: { id: saleId },
          data: {
            paid_amount: new Decimal(newPaidAmount),
            status: newStatus,
          },
          include: {
            customer: true,
            items: {
              include: {
                product: true,
              },
            },
            payments: true,
          },
        });

        return { payment, sale: updatedSale };
      });

      logger.info('Paiement ajouté à la vente', { saleId, paymentId: result.payment.id, tenantId });

      return result;
    } catch (error: any) {
      logger.error('Erreur lors de l\'ajout du paiement', { error: error.message, saleId });
      throw error;
    }
  }

  async cancelSale(id: string, tenantId: string, userId?: string) {
    try {
      const sale = await prisma.sale.findFirst({
        where: {
          id,
          tenant_id: tenantId,
          deleted_at: null,
        },
        include: {
          items: true,
        },
      });

      if (!sale) {
        throw new Error('SALE_NOT_FOUND');
      }

      if (sale.status === 'cancelled') {
        throw new Error('SALE_ALREADY_CANCELLED');
      }

      if (Number(sale.paid_amount) > 0) {
        throw new Error('CANNOT_CANCEL_SALE_WITH_PAYMENTS');
      }

      const cancelledSale = await prisma.$transaction(async (tx) => {
        for (const item of sale.items) {
          const product = await tx.product.findUnique({
            where: { id: item.product_id },
          });

          if (product && product.has_stock) {
            await tx.stockMovement.create({
              data: {
                tenant_id: tenantId,
                product_id: item.product_id,
                type: 'adjustment',
                quantity: item.quantity,
                unit_cost: item.unit_cost,
                unit_price: item.unit_price,
                reference_type: 'sale_cancellation',
                reference_id: sale.id,
                notes: `Annulation de la vente ${sale.invoice_number}`,
                performed_by: userId,
              },
            });
          }
        }

        return await tx.sale.update({
          where: { id },
          data: {
            status: 'cancelled',
          },
          include: {
            customer: true,
            items: {
              include: {
                product: true,
              },
            },
          },
        });
      });

      logger.info('Vente annulée', { saleId: id, tenantId });

      return cancelledSale;
    } catch (error: any) {
      logger.error('Erreur lors de l\'annulation de la vente', { error: error.message, saleId: id });
      throw error;
    }
  }

  async getSalesStats(tenantId: string, filters: {
    start_date?: Date;
    end_date?: Date;
    customer_id?: string;
  }): Promise<SaleStats> {
    try {
      const where: any = {
        tenant_id: tenantId,
        deleted_at: null,
        status: {
          not: 'cancelled',
        },
      };

      if (filters.start_date || filters.end_date) {
        where.sold_at = {};
        if (filters.start_date) {
          where.sold_at.gte = filters.start_date;
        }
        if (filters.end_date) {
          where.sold_at.lte = filters.end_date;
        }
      }

      if (filters.customer_id) {
        where.customer_id = filters.customer_id;
      }

      const sales = await prisma.sale.findMany({
        where,
        include: {
          items: true,
        },
      });

      const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
      const totalCost = sales.reduce((sum, sale) => {
        return sum + sale.items.reduce((itemSum, item) => {
          return itemSum + (item.unit_cost ? Number(item.unit_cost) * Number(item.quantity) : 0);
        }, 0);
      }, 0);
      const totalProfit = totalRevenue - totalCost;
      const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

      const pendingSales = sales.filter(s => s.status === 'pending' || s.status === 'partial');
      const pendingAmount = pendingSales.reduce((sum, sale) => {
        return sum + (Number(sale.total_amount) - Number(sale.paid_amount));
      }, 0);

      const productSales = new Map<string, {
        product_id: string;
        product_name: string;
        total_quantity: number;
        total_revenue: number;
      }>();

      for (const sale of sales) {
        for (const item of sale.items) {
          const existing = productSales.get(item.product_id);
          if (existing) {
            existing.total_quantity += Number(item.quantity);
            existing.total_revenue += Number(item.subtotal);
          } else {
            const product = await prisma.product.findUnique({
              where: { id: item.product_id },
              select: { name: true },
            });

            productSales.set(item.product_id, {
              product_id: item.product_id,
              product_name: product?.name || 'Produit supprimé',
              total_quantity: Number(item.quantity),
              total_revenue: Number(item.subtotal),
            });
          }
        }
      }

      const topProducts = Array.from(productSales.values())
        .sort((a, b) => b.total_revenue - a.total_revenue)
        .slice(0, 10);

      return {
        total_revenue: totalRevenue,
        total_cost: totalCost,
        total_profit: totalProfit,
        profit_margin: profitMargin,
        total_sales: sales.length,
        pending_amount: pendingAmount,
        top_products: topProducts,
      };
    } catch (error: any) {
      logger.error('Erreur lors du calcul des statistiques', { error: error.message });
      throw error;
    }
  }

  async deleteSale(id: string, tenantId: string): Promise<void> {
    try {
      const sale = await prisma.sale.findFirst({
        where: {
          id,
          tenant_id: tenantId,
          deleted_at: null,
        },
      });

      if (!sale) {
        throw new Error('SALE_NOT_FOUND');
      }

      if (sale.status !== 'cancelled') {
        throw new Error('CAN_ONLY_DELETE_CANCELLED_SALES');
      }

      await prisma.sale.update({
        where: { id },
        data: {
          deleted_at: new Date(),
        },
      });

      logger.info('Vente supprimée (soft delete)', { saleId: id, tenantId });
    } catch (error: any) {
      logger.error('Erreur lors de la suppression de la vente', { error: error.message, saleId: id });
      throw error;
    }
  }
}

export const saleService = new SaleService();
