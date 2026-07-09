// Module Stock/Inventaire
const Inventory = {
  currentSearch: '',

  async loadStock(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        let stockItems = MOCK_DATA.stockLevels;

        // Filtrer par recherche
        if (searchQuery) {
          stockItems = stockItems.filter(item =>
            item.product_name.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        this.renderStock(stockItems);
        return;
      }

      // Mode API réel
      const response = await api.get(`${CONFIG.ENDPOINTS.INVENTORY}/stock-levels`);

      if (response.success) {
        let stockItems = response.data;

        if (searchQuery) {
          stockItems = stockItems.filter(item =>
            item.product_name.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        this.renderStock(stockItems);
      }

    } catch (error) {
      console.error('Erreur chargement stock:', error);
      UI.showToast('Erreur lors du chargement du stock', 'error');
    }
  },

  renderStock(stockItems) {
    const container = document.getElementById('stockList');
    if (!container) return;

    if (stockItems.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: var(--space-8); color: var(--muted);">
          <p>Aucun produit en stock.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = stockItems.map(item => {
      // Déterminer le statut du stock
      let stockClass = 'ok';
      let stockLabel = 'OK';

      if (item.quantity <= 0) {
        stockClass = 'danger';
        stockLabel = 'Épuisé';
      } else if (item.quantity <= item.alert_threshold) {
        stockClass = 'warning';
        stockLabel = 'Bas';
      }

      return `
        <div class="product-card" data-product-id="${item.product_id}">
          <div class="product-info">
            <div class="product-name">${item.product_name}</div>
            <div class="product-stock">
              ${item.quantity} ${item.unit}
              <span class="stock-badge ${stockClass}">${stockLabel}</span>
            </div>
            <div class="product-category" style="font-size: var(--text-xs); color: var(--muted);">
              Valeur: ${UI.formatAmount(item.total_value || 0)} MRU
            </div>
          </div>
          <div class="product-price">${UI.formatAmount(item.unit_price || 0)} MRU</div>
        </div>
      `;
    }).join('');
  },

  setupSearch() {
    const searchInput = document.getElementById('stockSearch');
    if (!searchInput) return;

    let debounceTimer;

    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);

      debounceTimer = setTimeout(() => {
        this.loadStock(e.target.value.trim());
      }, CONFIG.SEARCH_DEBOUNCE_MS);
    });
  },

  async init() {
    await this.loadStock();
    this.setupSearch();
  }
};
