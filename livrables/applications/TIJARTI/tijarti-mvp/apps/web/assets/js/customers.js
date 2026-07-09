// Module Clients
const Customers = {
  currentSearch: '',

  async loadCustomers(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      let response;

      if (searchQuery) {
        // Recherche
        response = await api.get(`${CONFIG.ENDPOINTS.CUSTOMERS}/search`, {
          q: searchQuery
        });
      } else {
        // Liste complète
        response = await api.get(CONFIG.ENDPOINTS.CUSTOMERS, {
          limit: CONFIG.PAGINATION.DEFAULT_PAGE_SIZE
        });
      }

      if (response.success) {
        this.renderCustomers(response.data);
      }

    } catch (error) {
      console.error('Erreur chargement clients:', error);
      UI.showToast('Erreur lors du chargement des clients', 'error');
    }
  },

  renderCustomers(customers) {
    const container = document.getElementById('customersList');
    if (!container) return;

    if (customers.length === 0) {
      container.innerHTML = `
        <div class="customer-row">
          <div class="customer-info">
            <div class="customer-name">Aucun client trouvé</div>
            <div class="customer-phone">
              ${this.currentSearch ? 'Essayez un autre terme de recherche' : 'Ajoutez votre premier client'}
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = customers.map(customer => {
      const creditBalance = customer.credit_balance || 0;
      const creditLimit = customer.credit_limit || 0;

      // Déterminer le badge
      let badgeClass = 'ok';
      if (creditBalance > 0) {
        const ratio = creditLimit > 0 ? (creditBalance / creditLimit) : 1;
        if (ratio > 0.8) {
          badgeClass = 'critical';
        } else if (ratio > 0.5) {
          badgeClass = 'warning';
        }
      }

      return `
        <div class="customer-row" data-customer-id="${customer.id}">
          <div class="customer-info">
            <div class="customer-name">${customer.full_name}</div>
            <div class="customer-phone">${customer.phone || 'Pas de téléphone'}</div>
          </div>
          <div class="credit-badge ${badgeClass}">
            ${UI.formatAmount(creditBalance)} MRU
          </div>
        </div>
      `;
    }).join('');
  },

  setupSearch() {
    const searchInput = document.getElementById('customerSearch');
    if (!searchInput) return;

    let debounceTimer;

    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);

      debounceTimer = setTimeout(() => {
        this.loadCustomers(e.target.value.trim());
      }, CONFIG.SEARCH_DEBOUNCE_MS);
    });
  },

  async init() {
    await this.loadCustomers();
    this.setupSearch();
  }
};
