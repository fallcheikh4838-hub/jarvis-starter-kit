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

  showAddForm() {
    // Créer un formulaire sophistiqué pour ajouter un produit
    const formHTML = `
      <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h3 style="margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Nouveau Produit</h3>

        <div style="display: grid; gap: 16px;">
          <div>
            <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Nom du produit *</label>
            <input type="text" id="newProductName" placeholder="Ex: Pain complet"
              style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Catégorie</label>
              <select id="newProductCategory"
                style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                <option value="">Sélectionner</option>
                <option value="Épicerie">Épicerie</option>
                <option value="Boulangerie">Boulangerie</option>
                <option value="Boissons">Boissons</option>
                <option value="Hygiène">Hygiène</option>
                <option value="Fruits & Légumes">Fruits & Légumes</option>
              </select>
            </div>

            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Unité</label>
              <select id="newProductUnit"
                style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                <option value="unité">Unité</option>
                <option value="kg">Kilogramme (kg)</option>
                <option value="litre">Litre</option>
                <option value="boîte">Boîte</option>
                <option value="sachet">Sachet</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Prix de vente (MRU) *</label>
              <input type="number" id="newProductPrice" placeholder="0" min="0"
                style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" required />
            </div>

            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Stock initial</label>
              <input type="number" id="newProductStock" placeholder="0" min="0"
                style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px;">
            <button onclick="Products.hideAddForm()"
              style="flex: 1; padding: 12px; background: #f3f4f6; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;">
              Annuler
            </button>
            <button onclick="Products.submitNewProduct()"
              style="flex: 1; padding: 12px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;">
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    `;

    const container = document.querySelector('[data-od-id="screen-products"]');
    if (container) {
      // Insérer le formulaire au début
      const existingForm = container.querySelector('#productAddForm');
      if (existingForm) {
        existingForm.remove();
      }

      const div = document.createElement('div');
      div.id = 'productAddForm';
      div.innerHTML = formHTML;
      container.insertBefore(div, container.firstChild);

      // Focus sur le premier champ
      setTimeout(() => {
        document.getElementById('newProductName')?.focus();
      }, 100);
    }
  },

  hideAddForm() {
    const form = document.getElementById('productAddForm');
    if (form) {
      form.remove();
    }
  },

  async submitNewProduct() {
    const name = document.getElementById('newProductName')?.value.trim();
    const category = document.getElementById('newProductCategory')?.value;
    const unit = document.getElementById('newProductUnit')?.value;
    const price = parseInt(document.getElementById('newProductPrice')?.value) || 0;
    const stock = parseInt(document.getElementById('newProductStock')?.value) || 0;

    if (!name) {
      UI.showToast('Le nom est obligatoire', 'error');
      return;
    }

    if (price <= 0) {
      UI.showToast('Le prix doit être supérieur à 0', 'error');
      return;
    }

    try {
      UI.showLoader();

      const response = await api.post(CONFIG.ENDPOINTS.PRODUCTS, {
        name: name,
        selling_price: price,
        unit: unit,
        category_name: category,
        stock_quantity: stock
      });

      if (response.success) {
        UI.showToast('Produit ajouté avec succès', 'success');
        this.hideAddForm();
        await this.loadProducts();
      }
    } catch (error) {
      console.error('Erreur ajout produit:', error);
      UI.showToast('Erreur lors de l\'ajout du produit', 'error');
    } finally {
      UI.hideLoader();
    }
  },

  async init() {
    await this.loadProducts();
    this.setupSearch();
  }
};
