// Module Dashboard
const Dashboard = {
  async loadKPIs() {
    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const stats = MOCK_DATA.stats;

        // Mise à jour CA
        const revenueCard = document.querySelector('[data-od-id="kpi-revenue"] .kpi-value');
        if (revenueCard) {
          revenueCard.textContent = UI.formatAmount(stats.revenue);
        }

        // Mise à jour nombre de ventes
        const salesCard = document.querySelector('[data-od-id="kpi-sales"] .kpi-value');
        if (salesCard) {
          salesCard.textContent = stats.salesCount;
        }

        // Delta ventes
        const salesDelta = document.querySelector('[data-od-id="kpi-sales"] .kpi-delta');
        if (salesDelta) {
          salesDelta.textContent = '+2 vs hier';
        }

        // Crédit en cours
        const creditCard = document.querySelector('[data-od-id="kpi-credit"] .kpi-value');
        if (creditCard) {
          creditCard.textContent = UI.formatAmount(stats.credit);
        }

        const creditDelta = document.querySelector('[data-od-id="kpi-credit"] .kpi-delta');
        if (creditDelta) {
          creditDelta.textContent = '2 clients';
        }

        // Stock bas
        const stockCard = document.querySelector('[data-od-id="kpi-stock"] .kpi-value');
        if (stockCard) {
          stockCard.textContent = stats.lowStockCount;
        }

        const stockDelta = document.querySelector('[data-od-id="kpi-stock"] .kpi-delta');
        if (stockDelta) {
          stockDelta.textContent = 'Urgent';
          stockDelta.classList.add('negative');
        }

        return;
      }

      // Mode API réel
      const salesStatsResponse = await api.get(`${CONFIG.ENDPOINTS.SALES}/stats`, {
        period: 'today'
      });

      if (salesStatsResponse.success) {
        const stats = salesStatsResponse.data;

        const revenueCard = document.querySelector('[data-od-id="kpi-revenue"] .kpi-value');
        if (revenueCard) {
          revenueCard.textContent = UI.formatAmount(stats.total_amount || 0);
        }

        const salesCard = document.querySelector('[data-od-id="kpi-sales"] .kpi-value');
        if (salesCard) {
          salesCard.textContent = stats.count || 0;
        }

        const salesDelta = document.querySelector('[data-od-id="kpi-sales"] .kpi-delta');
        if (salesDelta) {
          salesDelta.textContent = stats.delta || 'Aucune donnée';
        }
      }

      const customersResponse = await api.get(CONFIG.ENDPOINTS.CUSTOMERS, {
        has_credit: true
      });

      if (customersResponse.success) {
        const customers = customersResponse.data;
        const totalCredit = customers.reduce((sum, c) => sum + (c.credit_balance || 0), 0);

        const creditCard = document.querySelector('[data-od-id="kpi-credit"] .kpi-value');
        if (creditCard) {
          creditCard.textContent = UI.formatAmount(totalCredit);
        }

        const creditDelta = document.querySelector('[data-od-id="kpi-credit"] .kpi-delta');
        if (creditDelta) {
          creditDelta.textContent = `${customers.length} clients`;
        }
      }

      const lowStockResponse = await api.get(`${CONFIG.ENDPOINTS.INVENTORY}/alerts/low-stock`);

      if (lowStockResponse.success) {
        const lowStockCount = lowStockResponse.data.length;

        const stockCard = document.querySelector('[data-od-id="kpi-stock"] .kpi-value');
        if (stockCard) {
          stockCard.textContent = lowStockCount;
        }

        const stockDelta = document.querySelector('[data-od-id="kpi-stock"] .kpi-delta');
        if (stockDelta) {
          stockDelta.textContent = lowStockCount > 0 ? 'Urgent' : 'Tout va bien';
          stockDelta.classList.toggle('negative', lowStockCount > 0);
        }
      }

    } catch (error) {
      console.error('Erreur chargement KPIs:', error);
      UI.showToast('Erreur lors du chargement des statistiques', 'error');
    }
  },

  async loadRecentActivity() {
    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const sales = MOCK_DATA.recentSales;
        const container = document.querySelector('[data-od-id="activity-section"] .customer-card');

        if (container) {
          container.innerHTML = sales.map(sale => `
            <div class="activity-item">
              <div class="activity-main">
                <div class="activity-title">${this.formatSaleTitle(sale)}</div>
                <div class="activity-meta">
                  Client: ${sale.customer_name || 'Anonyme'} · ${UI.formatDate(sale.created_at)}
                </div>
              </div>
              <div class="activity-amount">${UI.formatAmount(sale.total_amount)} MRU</div>
            </div>
          `).join('');
        }
        return;
      }

      // Mode API réel
      const response = await api.get(CONFIG.ENDPOINTS.SALES, {
        limit: 5,
        sort: 'created_at:desc'
      });

      if (response.success && response.data.length > 0) {
        const container = document.querySelector('[data-od-id="activity-section"] .customer-card');

        if (container) {
          container.innerHTML = response.data.map(sale => `
            <div class="activity-item">
              <div class="activity-main">
                <div class="activity-title">${this.formatSaleTitle(sale)}</div>
                <div class="activity-meta">
                  Client: ${sale.customer_name || 'Anonyme'} · ${UI.formatDate(sale.created_at)}
                </div>
              </div>
              <div class="activity-amount">${UI.formatAmount(sale.total_amount)} MRU</div>
            </div>
          `).join('');
        }
      }

    } catch (error) {
      console.error('Erreur activité récente:', error);
    }
  },

  formatSaleTitle(sale) {
    if (sale.items && sale.items.length > 0) {
      return sale.items.map(item => `${item.product_name} × ${item.quantity}`).join(', ');
    }
    return `Vente #${sale.sale_number}`;
  },

  async init() {
    UI.showLoader();

    // Charger en parallèle
    await Promise.all([
      this.loadKPIs(),
      this.loadRecentActivity()
    ]);

    UI.hideLoader();
  }
};
