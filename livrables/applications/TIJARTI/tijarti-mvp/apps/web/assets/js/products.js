// Module Produits
const Products = {
  currentSearch: '',

  async loadProducts(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      let response;

      if (searchQuery) {
        // Recherche
        response = await api.get(`${CONFIG.ENDPOINTS.PRODUCTS}/search`, {
          q: searchQuery
        });
      } else {
        // Liste complète
        response = await api.get(CONFIG.ENDPOINTS.PRODUCTS, {
          limit: CONFIG.PAGINATION.DEFAULT_PAGE_SIZE
        });
      }

      if (response.success) {
        this.renderProducts(response.data);
      }

    } catch (error) {
      console.error('Erreur chargement produits:', error);
      UI.showToast('Erreur lors du chargement des produits', 'error');
    }
  },

  renderProducts(products) {
    const container = document.getElementById('productsList');
    if (!container) return;

    if (products.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: var(--space-8); color: var(--muted);">
          <p>Aucun produit trouvé.</p>
          ${this.currentSearch ? '<p>Essayez un autre terme de recherche.</p>' : ''}
        </div>
      `;
      return;
    }

    container.innerHTML = products.map(product => `
      <div class="product-card" data-product-id="${product.id}">
        <div class="product-info">
          <div class="product-name">${product.name}</div>
          <div class="product-category">${product.category?.name || 'Sans catégorie'}</div>
          <div class="product-stock">
            Stock: ${product.stock_quantity || 0} ${product.unit || 'unité'}
          </div>
        </div>
        <div class="product-price">${UI.formatAmount(product.price)} MRU</div>
      </div>
    `).join('');
  },

  setupSearch() {
    const searchInput = document.getElementById('productSearch');
    if (!searchInput) return;

    let debounceTimer;

    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);

      debounceTimer = setTimeout(() => {
        this.loadProducts(e.target.value.trim());
      }, CONFIG.SEARCH_DEBOUNCE_MS);
    });
  },

  async init() {
    await this.loadProducts();
    this.setupSearch();
  }
};
