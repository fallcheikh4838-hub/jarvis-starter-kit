import { prisma } from '../../config/database';
import { Prisma } from '@prisma/client';

export interface CreateCustomerData {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  credit_limit?: number;
}

export interface UpdateCustomerData {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  credit_limit?: number;
}

export class CustomerRepository {
  async findById(id: string, tenantId: string) {
    return await prisma.customer.findFirst({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      include: {
        sales: {
          where: { deleted_at: null },
          orderBy: { sold_at: 'desc' },
          take: 10,
        },
        payments: {
          where: {},
          orderBy: { received_at: 'desc' },
          take: 10,
        },
      },
    });
  }

  async findMany(
    tenantId: string,
    filters: {
      search?: string;
      cursor?: string;
      limit?: number;
    }
  ) {
    const { search, cursor, limit = 20 } = filters;

    const where: Prisma.CustomerWhereInput = {
      tenant_id: tenantId,
      deleted_at: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { created_at: 'desc' },
      take: limit + 1,
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
    });

    const hasNextPage = customers.length > limit;
    const items = hasNextPage ? customers.slice(0, -1) : customers;

    return {
      items,
      next_cursor: hasNextPage ? items[items.length - 1]?.id : null,
      has_next_page: hasNextPage,
    };
  }

  async create(tenantId: string, data: CreateCustomerData) {
    return await prisma.customer.create({
      data: {
        ...data,
        tenant_id: tenantId,
        credit_limit: data.credit_limit || 0,
      },
    });
  }

  async update(id: string, tenantId: string, data: UpdateCustomerData) {
    return await prisma.customer.update({
      where: {
        id,
        tenant_id: tenantId,
        deleted_at: null,
      },
      data,
    });
  }

  async softDelete(id: string, tenantId: string) {
    return await prisma.customer.update({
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

  async getCreditBalance(customerId: string, tenantId: string) {
    const sales = await prisma.sale.aggregate({
      where: {
        customer_id: customerId,
        tenant_id: tenantId,
        deleted_at: null,
        status: { in: ['pending', 'partial'] },
      },
      _sum: {
        total_amount: true,
        paid_amount: true,
      },
    });

    const totalDue = (sales._sum.total_amount || 0) as number;
    const totalPaid = (sales._sum.paid_amount || 0) as number;

    return totalDue - totalPaid;
  }

  async getPurchaseHistory(customerId: string, tenantId: string, limit = 10) {
    return await prisma.sale.findMany({
      where: {
        customer_id: customerId,
        tenant_id: tenantId,
        deleted_at: null,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { sold_at: 'desc' },
      take: limit,
    });
  }

  async countActiveSales(customerId: string, tenantId: string): Promise<number> {
    return await prisma.sale.count({
      where: {
        customer_id: customerId,
        tenant_id: tenantId,
        deleted_at: null,
        status: { in: ['pending', 'partial'] },
      },
    });
  }
}

export const customerRepository = new CustomerRepository();
