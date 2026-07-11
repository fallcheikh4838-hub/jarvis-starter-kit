// Module Produits
const Products = {
  currentSearch: '',

  async loadProducts(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        let products = MOCK_DATA.products;

        // Filtrer par recherche
        if (searchQuery) {
          products = products.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        this.renderProducts(products);
        return;
      }

      // Mode API réel
      let response;

      if (searchQuery) {
        response = await api.get(`${CONFIG.ENDPOINTS.PRODUCTS}/search`, {
          q: searchQuery
        });
      } else {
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

  calculateStockPercentage(stock) {
    // Supposons qu'un stock de 50+ est considéré comme "plein"
    const maxStock = 50;
    return Math.min(100, (stock / maxStock) * 100);
  },

  getStockStatus(stock) {
    if (stock === 0) return 'critical';
    if (stock <= 10) return 'critical';
    if (stock <= 20) return 'low';
    return 'ok';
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

    container.innerHTML = products.map(product => {
      const stock = product.stock_quantity || 0;
      const stockPercent = this.calculateStockPercentage(stock);
      const stockStatus = this.getStockStatus(stock);

      return `
      <div class="product-card" data-product-id="${product.id}" onclick="Products.showDetails(${product.id})">
        <div class="product-card-header">
          <span class="product-category-badge">${UI.escapeHtml(product.category?.name || 'Produit')}</span>
          <div class="product-price-badge">
            ${UI.formatAmount(product.price)}<span class="product-price-currency">MRU</span>
          </div>
        </div>

        <div class="product-info">
          <div class="product-name">${UI.escapeHtml(product.name)}</div>

          <div class="product-stock-wrapper">
            <div class="product-stock-label">
              <span>Stock</span>
              <span class="product-stock-value">${stock} ${product.unit || 'unité'}</span>
            </div>
            <div class="product-stock-bar">
              <div class="product-stock-fill ${stockStatus}" style="width: ${stockPercent}%"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    }).join('');
  },

  showDetails(productId) {
    // Mode mock
    if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
      const product = MOCK_DATA.products?.find(p => p.id === productId);
      if (!product) return;

      const modalContent = `
        <div class="modal-container">
          <div class="modal-header">
            <div class="modal-title">Détails du produit</div>
            <button class="modal-close" onclick="UI.closeModal()">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-field">
              <label class="form-label">Nom du produit</label>
              <div style="font-size: var(--text-lg); font-weight: 600; color: var(--fg);">
                ${UI.escapeHtml(product.name)}
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Catégorie</label>
              <div style="font-size: var(--text-base); color: var(--fg);">
                ${UI.escapeHtml(product.category?.name || 'Sans catégorie')}
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Unité de mesure</label>
              <div style="font-size: var(--text-base); color: var(--fg);">
                ${UI.escapeHtml(product.unit || 'unité')}
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Prix de vente</label>
              <div style="font-size: var(--text-2xl); font-weight: 700; color: var(--accent); font-family: var(--font-mono);">
                ${UI.formatAmount(product.price)} MRU
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Stock disponible</label>
              <div style="font-size: var(--text-xl); font-weight: 600; color: ${(product.stock_quantity || 0) > 10 ? 'var(--success)' : (product.stock_quantity || 0) > 0 ? 'var(--warning)' : 'var(--danger)'};">
                ${product.stock_quantity || 0} ${product.unit || 'unité'}
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Fermer</button>
            <button type="button" class="btn btn-primary" onclick="Products.showEditForm(${productId})">Modifier</button>
          </div>
        </div>
      `;

      UI.showModal(modalContent);
      return;
    }

    // Mode API réel (à implémenter)
  },

  showEditForm(productId) {
    // Mode mock
    if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
      const product = MOCK_DATA.products?.find(p => p.id === productId);
      if (!product) return;

      const modalContent = `
        <div class="modal-container">
          <div class="modal-header">
            <div class="modal-title">Modifier le produit</div>
            <button class="modal-close" onclick="UI.closeModal()">&times;</button>
          </div>
          <form id="editProductForm" class="modal-body" onsubmit="Products.submitEdit(event, ${productId})">
            <div class="form-field">
              <label class="form-label">Nom du produit <span class="form-required">*</span></label>
              <input type="text" name="name" class="form-input" value="${UI.escapeHtml(product.name)}" required>
            </div>

            <div class="form-field">
              <label class="form-label">Catégorie</label>
              <select name="category" class="form-input">
                <option value="">Sélectionner</option>
                <option value="Épicerie" ${product.category?.name === 'Épicerie' ? 'selected' : ''}>Épicerie</option>
                <option value="Boulangerie" ${product.category?.name === 'Boulangerie' ? 'selected' : ''}>Boulangerie</option>
                <option value="Boissons" ${product.category?.name === 'Boissons' ? 'selected' : ''}>Boissons</option>
                <option value="Hygiène" ${product.category?.name === 'Hygiène' ? 'selected' : ''}>Hygiène</option>
                <option value="Fruits & Légumes" ${product.category?.name === 'Fruits & Légumes' ? 'selected' : ''}>Fruits & Légumes</option>
              </select>
            </div>

            <div class="form-field">
              <label class="form-label">Unité</label>
              <select name="unit" class="form-input">
                <option value="unité" ${product.unit === 'unité' ? 'selected' : ''}>Unité</option>
                <option value="kg" ${product.unit === 'kg' ? 'selected' : ''}>Kilogramme (kg)</option>
                <option value="litre" ${product.unit === 'litre' ? 'selected' : ''}>Litre</option>
                <option value="boîte" ${product.unit === 'boîte' ? 'selected' : ''}>Boîte</option>
                <option value="sachet" ${product.unit === 'sachet' ? 'selected' : ''}>Sachet</option>
              </select>
            </div>

            <div class="form-field">
              <label class="form-label">Prix de vente <span class="form-required">*</span></label>
              <div class="input-currency">
                <span class="currency-symbol">MRU</span>
                <input type="number" name="price" class="form-input" value="${product.price}" min="0" required>
              </div>
            </div>

            <div class="form-field">
              <label class="form-label">Stock</label>
              <input type="number" name="stock" class="form-input" value="${product.stock_quantity || 0}" min="0">
            </div>
          </form>
          <div class="modal-footer">
            <button type="button" class="btn btn-danger" onclick="Products.confirmDelete(${productId})">Supprimer</button>
            <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Annuler</button>
            <button type="submit" form="editProductForm" class="btn btn-primary">Enregistrer</button>
          </div>
        </div>
      `;

      UI.showModal(modalContent);
      return;
    }

    // Mode API réel (à implémenter)
  },

  async submitEdit(event, productId) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const productData = {
      name: formData.get('name'),
      category: formData.get('category') || 'Sans catégorie',
      unit: formData.get('unit') || 'unité',
      price: parseInt(formData.get('price')) || 0,
      stock_quantity: parseInt(formData.get('stock')) || 0
    };

    if (productData.price <= 0) {
      UI.showToast('Le prix doit être supérieur à 0', 'error');
      return;
    }

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const product = MOCK_DATA.products?.find(p => p.id === productId);
        if (product) {
          Object.assign(product, productData);
          product.category = { name: productData.category };
          UI.showToast('Produit modifié avec succès', 'success');
          UI.closeModal();
          this.loadProducts();
        }
        return;
      }

      // Mode API réel (à implémenter)
    } catch (error) {
      console.error('Erreur modification produit:', error);
      UI.showToast('Erreur lors de la modification', 'error');
    }
  },

  confirmDelete(productId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      this.deleteProduct(productId);
    }
  },

  async deleteProduct(productId) {
    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const index = MOCK_DATA.products?.findIndex(p => p.id === productId);
        if (index !== -1) {
          MOCK_DATA.products.splice(index, 1);
          UI.showToast('Produit supprimé', 'success');
          UI.closeModal();
          this.loadProducts();
        }
        return;
      }

      // Mode API réel (à implémenter)
    } catch (error) {
      console.error('Erreur suppression produit:', error);
      UI.showToast('Erreur lors de la suppression', 'error');
    }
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

  showAddForm() {
    const modalContent = `
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-title">Nouveau Produit</div>
          <button class="modal-close" onclick="UI.closeModal()">&times;</button>
        </div>
        <form id="addProductForm" class="modal-body" onsubmit="Products.submitForm(event)">
          <div class="form-field">
            <label class="form-label">Nom du produit <span class="form-required">*</span></label>
            <input type="text" name="name" class="form-input" placeholder="Ex: Pain complet" required>
          </div>

          <div class="form-field">
            <label class="form-label">Catégorie</label>
            <select name="category" class="form-input">
              <option value="">Sélectionner</option>
              <option value="Épicerie">Épicerie</option>
              <option value="Boulangerie">Boulangerie</option>
              <option value="Boissons">Boissons</option>
              <option value="Hygiène">Hygiène</option>
              <option value="Fruits & Légumes">Fruits & Légumes</option>
            </select>
          </div>

          <div class="form-field">
            <label class="form-label">Unité</label>
            <select name="unit" class="form-input">
              <option value="unité">Unité</option>
              <option value="kg">Kilogramme (kg)</option>
              <option value="litre">Litre</option>
              <option value="boîte">Boîte</option>
              <option value="sachet">Sachet</option>
            </select>
          </div>

          <div class="form-field">
            <label class="form-label">Prix de vente <span class="form-required">*</span></label>
            <div class="input-currency">
              <span class="currency-symbol">MRU</span>
              <input type="number" name="price" class="form-input" placeholder="0" min="0" required>
            </div>
          </div>

          <div class="form-field">
            <label class="form-label">Stock initial</label>
            <input type="number" name="stock" class="form-input" placeholder="0" min="0">
            <div class="field-hint">Quantité disponible en stock</div>
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Annuler</button>
          <button type="submit" form="addProductForm" class="btn btn-primary">Créer le produit</button>
        </div>
      </div>
    `;

    UI.showModal(modalContent);
  },

  async submitForm(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const productData = {
      name: formData.get('name'),
      category: formData.get('category') || 'Sans catégorie',
      unit: formData.get('unit') || 'unité',
      price: parseInt(formData.get('price')) || 0,
      stock_quantity: parseInt(formData.get('stock')) || 0
    };

    if (productData.price <= 0) {
      UI.showToast('Le prix doit être supérieur à 0', 'error');
      return;
    }

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const newProduct = {
          ...productData,
          id: MOCK_DATA.products.length + 1,
          category: { name: productData.category }
        };

        MOCK_DATA.products.push(newProduct);
        UI.showToast('Produit ajouté avec succès', 'success');
        UI.closeModal();
        this.loadProducts();
        return;
      }

      // Mode API réel
      const response = await api.post(CONFIG.ENDPOINTS.PRODUCTS, {
        name: productData.name,
        selling_price: productData.price,
        unit: productData.unit,
        category_name: productData.category,
        stock_quantity: productData.stock_quantity
      });

      if (response.success) {
        UI.showToast('Produit ajouté avec succès', 'success');
        UI.closeModal();
        this.loadProducts();
      } else {
        UI.showToast(response.error || 'Erreur lors de l\'ajout', 'error');
      }
    } catch (error) {
      console.error('Erreur ajout produit:', error);
      UI.showToast('Erreur lors de l\'ajout du produit', 'error');
    }
  },

  async init() {
    await this.loadProducts();
    this.setupSearch();
  }
};
