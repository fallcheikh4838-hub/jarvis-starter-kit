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

  formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return { value: diff, unit: 'sec' };
    if (diff < 3600) return { value: Math.floor(diff / 60), unit: 'min' };
    if (diff < 86400) return { value: Math.floor(diff / 3600), unit: 'h' };
    return { value: Math.floor(diff / 86400), unit: 'j' };
  },

  getRankClass(rank) {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-other';
  },

  calculateTrendPercentage(amount, totalAmount) {
    // Pourcentage de cette vente par rapport au total des ventes de la journée
    return Math.round((amount / totalAmount) * 100);
  },

  calculateProgressWidth(amount, maxAmount) {
    return Math.round((amount / maxAmount) * 100);
  },

  isRecentTransaction(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / 60000);
    return diffMinutes < 5;
  },

  async loadRecentActivity() {
    console.log('🔄 Chargement activité récente - VERSION ANALYTICS PREMIUM');
    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        let sales = MOCK_DATA.recentSales;
        const container = document.querySelector('[data-od-id="activity-section"] .customer-card');
        console.log('📦 Container trouvé:', container);
        console.log('📊 Ventes:', sales);

        if (container) {
          // Trier par montant décroissant pour classement
          const sortedSales = [...sales].sort((a, b) => b.total_amount - a.total_amount);
          const maxAmount = sortedSales[0]?.total_amount || 1;

          // Calculer le total des ventes de la journée
          const totalDayAmount = sortedSales.reduce((sum, sale) => sum + sale.total_amount, 0);

          // Header
          let html = `
            <div class="activity-container">
              <div class="activity-header">
                <div class="activity-header-cell">Rang</div>
                <div class="activity-header-cell">Temps</div>
                <div class="activity-header-cell">Transaction</div>
                <div class="activity-header-cell">Articles</div>
                <div class="activity-header-cell">Montant</div>
              </div>
          `;

          // Lignes
          html += sortedSales.map((sale, index) => {
            const rank = index + 1;
            const timeAgo = this.formatTimeAgo(sale.created_at);
            const isRecent = this.isRecentTransaction(sale.created_at);
            const trendPercent = this.calculateTrendPercentage(sale.total_amount, totalDayAmount);
            const progressWidth = this.calculateProgressWidth(sale.total_amount, maxAmount);
            const rankClass = this.getRankClass(rank);

            return `
            <div class="activity-item" onclick="Dashboard.showSaleDetails(${sale.id})">
              <div class="activity-rank">
                <div class="rank-badge ${rankClass}">#${rank}</div>
                ${isRecent ? '<div class="status-dot"></div>' : ''}
              </div>

              <div class="activity-time">
                <div class="activity-time-value">${timeAgo.value}</div>
                <div class="activity-time-unit">${timeAgo.unit}</div>
              </div>

              <div class="activity-details">
                <div class="activity-client">${UI.escapeHtml(sale.customer_name || 'Client anonyme')}</div>
                <div class="activity-products">${this.formatSaleTitle(sale)}</div>
              </div>

              <div class="activity-items">
                <svg class="activity-items-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
                <div class="activity-items-count">${sale.items.length}</div>
              </div>

              <div class="activity-amount-wrapper">
                <div class="activity-amount-row">
                  <div>
                    <span class="activity-amount">${UI.formatAmount(sale.total_amount)}</span><span class="activity-amount-currency">MRU</span>
                  </div>
                  <div class="activity-trend">
                    <div class="activity-trend-icon">↗</div>
                    <div class="activity-trend-value">${trendPercent}%</div>
                  </div>
                </div>
                <div class="activity-progress">
                  <div class="activity-progress-fill" style="width: ${progressWidth}%;"></div>
                </div>
              </div>
            </div>
            `;
          }).join('');

          html += '</div>';
          container.innerHTML = html;
        }
        return;
      }

      // Mode API réel
      const response = await api.get(CONFIG.ENDPOINTS.SALES, {
        limit: 10,
      });

      const salesRaw = response.success ? (response.data?.data || response.data || []) : [];
      if (Array.isArray(salesRaw) && salesRaw.length > 0) {
        const container = document.querySelector('[data-od-id="activity-section"] .customer-card');

        if (container) {
          const sortedSales = [...salesRaw].sort((a, b) => {
            const amountA = Number(a.totalAmount || a.total_amount || 0);
            const amountB = Number(b.totalAmount || b.total_amount || 0);
            return amountB - amountA;
          });
          const maxAmount = sortedSales[0]?.total_amount || 1;

          // Calculer le total des ventes de la journée
          const totalDayAmount = sortedSales.reduce((sum, sale) => sum + sale.total_amount, 0);

          let html = `
            <div class="activity-container">
              <div class="activity-header">
                <div class="activity-header-cell">Rang</div>
                <div class="activity-header-cell">Temps</div>
                <div class="activity-header-cell">Transaction</div>
                <div class="activity-header-cell">Articles</div>
                <div class="activity-header-cell">Montant</div>
              </div>
          `;

          html += sortedSales.map((sale, index) => {
            const rank = index + 1;
            const timeAgo = this.formatTimeAgo(sale.created_at);
            const isRecent = this.isRecentTransaction(sale.created_at);
            const trendPercent = this.calculateTrendPercentage(sale.total_amount, totalDayAmount);
            const progressWidth = this.calculateProgressWidth(sale.total_amount, maxAmount);
            const rankClass = this.getRankClass(rank);

            return `
            <div class="activity-item" onclick="Dashboard.showSaleDetails(${sale.id})">
              <div class="activity-rank">
                <div class="rank-badge ${rankClass}">#${rank}</div>
                ${isRecent ? '<div class="status-dot"></div>' : ''}
              </div>

              <div class="activity-time">
                <div class="activity-time-value">${timeAgo.value}</div>
                <div class="activity-time-unit">${timeAgo.unit}</div>
              </div>

              <div class="activity-details">
                <div class="activity-client">${UI.escapeHtml(sale.customer_name || 'Client anonyme')}</div>
                <div class="activity-products">${this.formatSaleTitle(sale)}</div>
              </div>

              <div class="activity-items">
                <svg class="activity-items-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
                <div class="activity-items-count">${sale.items?.length || 0}</div>
              </div>

              <div class="activity-amount-wrapper">
                <div class="activity-amount-row">
                  <div>
                    <span class="activity-amount">${UI.formatAmount(sale.total_amount)}</span><span class="activity-amount-currency">MRU</span>
                  </div>
                  <div class="activity-trend">
                    <div class="activity-trend-icon">↗</div>
                    <div class="activity-trend-value">${trendPercent}%</div>
                  </div>
                </div>
                <div class="activity-progress">
                  <div class="activity-progress-fill" style="width: ${progressWidth}%;"></div>
                </div>
              </div>
            </div>
            `;
          }).join('');

          html += '</div>';
          container.innerHTML = html;
        }
      }

    } catch (error) {
      console.error('Erreur activité récente:', error);
    }
  },

  showSaleDetails(saleId) {
    // Mode mock
    if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
      const sale = MOCK_DATA.recentSales?.find(s => s.id === saleId);
      if (!sale) return;

      const modalContent = `
        <div class="modal-container">
          <div class="modal-header">
            <div class="modal-title">Détails de la vente #${sale.id}</div>
            <button class="modal-close" onclick="UI.closeModal()">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-field">
              <label class="form-label">Client</label>
              <div style="font-size: var(--text-base); font-weight: 600; color: var(--fg);">
                ${UI.escapeHtml(sale.customer_name || 'Client anonyme')}
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Date et heure</label>
              <div style="font-size: var(--text-base); color: var(--fg);">
                ${new Date(sale.created_at).toLocaleString('fr-FR', {
                  dateStyle: 'long',
                  timeStyle: 'short'
                })}
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Produits</label>
              <div style="background: var(--bg); padding: var(--space-4); border-radius: var(--radius-md);">
                ${sale.items.map(item => `
                  <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-2) 0;">
                    <div>
                      <div style="font-weight: 600; color: var(--fg);">${UI.escapeHtml(item.product_name)}</div>
                      <div style="font-size: var(--text-sm); color: var(--muted);">
                        ${item.quantity} × ${UI.formatAmount(item.unit_price)} MRU
                      </div>
                    </div>
                    <div style="font-weight: 700; font-family: var(--font-mono);">
                      ${UI.formatAmount(item.quantity * item.unit_price)} MRU
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="form-field">
              <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-4); background: var(--accent-light); border-radius: var(--radius-md);">
                <div style="font-size: var(--text-lg); font-weight: 700; color: var(--fg);">Total</div>
                <div style="font-size: var(--text-2xl); font-weight: 700; color: var(--accent); font-family: var(--font-mono);">
                  ${UI.formatAmount(sale.total_amount)} MRU
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Fermer</button>
          </div>
        </div>
      `;

      UI.showModal(modalContent);
      return;
    }

    // Mode API réel (à implémenter)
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
