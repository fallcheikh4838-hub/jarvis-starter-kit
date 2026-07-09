import { customerRepository, CreateCustomerData, UpdateCustomerData } from './customer.repository';
import { logger } from '../../utils/logger';

export class CustomerService {
  async getCustomers(
    tenantId: string,
    filters: {
      search?: string;
      cursor?: string;
      limit?: number;
    }
  ) {
    try {
      return await customerRepository.findMany(tenantId, filters);
    } catch (error: any) {
      logger.error('Erreur lors de la récupération des clients', { error: error.message });
      throw error;
    }
  }

  async getCustomerById(id: string, tenantId: string) {
    try {
      const customer = await customerRepository.findById(id, tenantId);

      if (!customer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      const creditBalance = await customerRepository.getCreditBalance(id, tenantId);

      return {
        ...customer,
        credit_balance: creditBalance,
      };
    } catch (error: any) {
      logger.error('Erreur lors de la récupération du client', { error: error.message, customerId: id });
      throw error;
    }
  }

  async createCustomer(tenantId: string, data: CreateCustomerData) {
    try {
      const customer = await customerRepository.create(tenantId, data);

      logger.info('Client créé', { customerId: customer.id, tenantId });

      return customer;
    } catch (error: any) {
      logger.error('Erreur lors de la création du client', { error: error.message });
      throw error;
    }
  }

  async updateCustomer(id: string, tenantId: string, data: UpdateCustomerData) {
    try {
      const existingCustomer = await customerRepository.findById(id, tenantId);
      if (!existingCustomer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      const customer = await customerRepository.update(id, tenantId, data);

      logger.info('Client mis à jour', { customerId: id, tenantId });

      return customer;
    } catch (error: any) {
      logger.error('Erreur lors de la mise à jour du client', { error: error.message, customerId: id });
      throw error;
    }
  }

  async deleteCustomer(id: string, tenantId: string): Promise<void> {
    try {
      const customer = await customerRepository.findById(id, tenantId);
      if (!customer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      const activeSalesCount = await customerRepository.countActiveSales(id, tenantId);
      if (activeSalesCount > 0) {
        throw new Error('CUSTOMER_HAS_ACTIVE_SALES');
      }

      await customerRepository.softDelete(id, tenantId);

      logger.info('Client supprimé (soft delete)', { customerId: id, tenantId });
    } catch (error: any) {
      logger.error('Erreur lors de la suppression du client', { error: error.message, customerId: id });
      throw error;
    }
  }

  async searchCustomers(tenantId: string, query: string, limit = 20) {
    try {
      return await customerRepository.findMany(tenantId, {
        search: query,
        limit,
      });
    } catch (error: any) {
      logger.error('Erreur lors de la recherche de clients', { error: error.message, query });
      throw error;
    }
  }

  async getCreditBalance(customerId: string, tenantId: string) {
    try {
      const customer = await customerRepository.findById(customerId, tenantId);
      if (!customer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      const balance = await customerRepository.getCreditBalance(customerId, tenantId);

      return {
        customer_id: customerId,
        credit_limit: customer.credit_limit,
        credit_balance: balance,
        credit_available: Number(customer.credit_limit) - balance,
      };
    } catch (error: any) {
      logger.error('Erreur lors du calcul du solde crédit', { error: error.message, customerId });
      throw error;
    }
  }

  async validateCreditLimit(customerId: string, tenantId: string, amount: number): Promise<boolean> {
    try {
      const creditInfo = await this.getCreditBalance(customerId, tenantId);

      if (creditInfo.credit_available < amount) {
        throw new Error('CREDIT_LIMIT_EXCEEDED');
      }

      return true;
    } catch (error: any) {
      logger.error('Erreur lors de la validation de la limite de crédit', {
        error: error.message,
        customerId,
        amount,
      });
      throw error;
    }
  }

  async getPurchaseHistory(customerId: string, tenantId: string, limit = 10) {
    try {
      const customer = await customerRepository.findById(customerId, tenantId);
      if (!customer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      return await customerRepository.getPurchaseHistory(customerId, tenantId, limit);
    } catch (error: any) {
      logger.error('Erreur lors de la récupération de l\'historique d\'achats', {
        error: error.message,
        customerId,
      });
      throw error;
    }
  }
}

export const customerService = new CustomerService();
