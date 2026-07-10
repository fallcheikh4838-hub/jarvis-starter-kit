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

  showAddForm(autoOpenNew = false) {
    // Formulaire progressif Option 2 - Version sophistiquée
    const formHTML = `
      <div style="background: white; border-radius: 16px; padding: 30px; margin-bottom: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.15);" id="productFormContainer">
        <h3 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 700; color: #111827;">Nouveau Produit</h3>

        <div style="display: grid; gap: 20px;">
          <div>
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">
              Nom du produit <span style="color: #ef4444;">*</span>
            </label>
            <input type="text" id="newProductName" placeholder="Ex: Pain complet"
              style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
              onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
              onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Catégorie</label>
              <select id="newProductCategory"
                style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
                <option value="">Sélectionner</option>
                <option value="Épicerie">Épicerie</option>
                <option value="Boulangerie">Boulangerie</option>
                <option value="Boissons">Boissons</option>
                <option value="Hygiène">Hygiène</option>
                <option value="Fruits & Légumes">Fruits & Légumes</option>
              </select>
            </div>

            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Unité</label>
              <select id="newProductUnit"
                style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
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
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">
                Prix de vente (MRU) <span style="color: #ef4444;">*</span>
              </label>
              <input type="number" id="newProductPrice" placeholder="0" min="0"
                style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
            </div>

            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Stock initial</label>
              <input type="number" id="newProductStock" placeholder="0" min="0"
                style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
            </div>
          </div>

          <!-- Section extensible pour achat & fournisseur -->
          <div style="border-top: 2px dashed #e5e7eb; margin: 24px 0; padding-top: 20px;">
            <div style="text-align: center; margin-bottom: 16px;">
              <button id="toggleAdvanced" onclick="Products.toggleAdvancedSection()" type="button"
                style="background: none; border: 2px solid #3b82f6; color: #3b82f6; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;"
                onmouseover="this.style.background='#3b82f6'; this.style.color='white'"
                onmouseout="this.style.background='none'; this.style.color='#3b82f6'">
                ➕ Ajouter info. d'achat & fournisseur (optionnel)
              </button>
            </div>

            <div id="advancedSection" style="display: none;">
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Fournisseur principal</label>
                <select id="newProductSupplier"
                  style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                  onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                  onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
                  <option value="">Aucun fournisseur</option>
                  <option value="boulangerie">Boulangerie Al Baraka</option>
                  <option value="grossiste">Grossiste Mauritanien</option>
                  <option value="importateur">Importateur Sénégalais</option>
                </select>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                <div>
                  <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Prix d'achat unitaire (MRU)</label>
                  <input type="number" id="newProductCost" placeholder="0" min="0" oninput="Products.updateMargin()"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                    onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                    onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
                </div>

                <div>
                  <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">
                    Marge <span style="font-weight: 400; color: #6b7280; font-size: 13px;">(calculée auto)</span>
                  </label>
                  <input type="text" id="marginDisplay" placeholder="0 MRU (0%)" disabled
                    style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; background: #f9fafb; color: #374151; font-weight: 600;" />
                </div>
              </div>

              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Conditions de paiement</label>
                <select id="newProductPaymentTerms"
                  style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                  onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                  onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
                  <option value="cash">Paiement comptant</option>
                  <option value="7">Net 7 jours</option>
                  <option value="15">Net 15 jours</option>
                  <option value="30">Net 30 jours</option>
                  <option value="45">Net 45 jours</option>
                  <option value="60">Net 60 jours</option>
                </select>
              </div>

              <div style="display: flex; align-items: center; gap: 10px; padding: 14px; background: #f9fafb; border-radius: 10px; cursor: pointer; transition: all 0.2s;"
                onmouseover="this.style.background='#f3f4f6'" onmouseout="this.style.background='#f9fafb'">
                <input type="checkbox" id="creditPurchase" style="width: 20px; height: 20px; cursor: pointer;">
                <label for="creditPurchase" style="font-size: 14px; font-weight: 500; color: #374151; cursor: pointer;">Achat à crédit</label>
              </div>
            </div>

            <div id="advancedInfo" style="background: #dbeafe; border-left: 4px solid #3b82f6; padding: 14px 16px; border-radius: 8px; margin-top: 8px;">
              <p style="font-size: 13px; color: #1e40af; line-height: 1.5; margin: 0;">
                <strong>💡 Conseil :</strong> Renseignez les informations d'achat et fournisseur pour suivre vos crédits fournisseurs et automatiser votre comptabilité.
              </p>
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px;">
            <button onclick="Products.hideAddForm()" type="button"
              style="flex: 1; padding: 14px; background: #f3f4f6; color: #374151; border: none; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s;"
              onmouseover="this.style.background='#e5e7eb'" onmouseout="this.style.background='#f3f4f6'">
              Annuler
            </button>
            <button onclick="Products.submitNewProduct()" type="button"
              style="flex: 1; padding: 14px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4); transition: all 0.2s;"
              onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(59, 130, 246, 0.5)'"
              onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(59, 130, 246, 0.4)'">
              Enregistrer le produit
            </button>
          </div>
        </div>
      </div>
    `;

    const container = document.querySelector('[data-od-id="screen-produits"]');
    if (container) {
      const existingForm = container.querySelector('#productAddForm');
      if (existingForm) {
        existingForm.remove();
      }

      const div = document.createElement('div');
      div.id = 'productAddForm';
      div.innerHTML = formHTML;
      container.insertBefore(div, container.firstChild);

      // Focus sur le champ Nom du produit
      setTimeout(() => {
        const nameInput = document.getElementById('newProductName');
        if (nameInput) {
          nameInput.focus();
          nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // Ajouter listener pour calcul de marge en temps réel
        const priceInput = document.getElementById('newProductPrice');
        if (priceInput) {
          priceInput.addEventListener('input', () => this.updateMargin());
        }
      }, 200);
    }
  },

  toggleAdvancedSection() {
    const section = document.getElementById('advancedSection');
    const info = document.getElementById('advancedInfo');
    const btn = document.getElementById('toggleAdvanced');

    if (!section || !info || !btn) return;

    if (section.style.display === 'none') {
      section.style.display = 'block';
      info.style.display = 'none';
      btn.textContent = '➖ Masquer info. d\'achat & fournisseur';
    } else {
      section.style.display = 'none';
      info.style.display = 'block';
      btn.textContent = '➕ Ajouter info. d\'achat & fournisseur (optionnel)';
    }
  },

  updateMargin() {
    const sellingPrice = parseFloat(document.getElementById('newProductPrice')?.value) || 0;
    const costPrice = parseFloat(document.getElementById('newProductCost')?.value) || 0;
    const margin = sellingPrice - costPrice;
    const marginPercent = costPrice > 0 ? ((margin / costPrice) * 100).toFixed(0) : 0;

    const display = document.getElementById('marginDisplay');
    if (display) {
      display.value = `${margin} MRU (${marginPercent}%)`;
      // Changer la couleur selon la marge
      if (margin > 0) {
        display.style.background = '#d1fae5';
        display.style.color = '#065f46';
      } else if (margin < 0) {
        display.style.background = '#fee2e2';
        display.style.color = '#991b1b';
      } else {
        display.style.background = '#f9fafb';
        display.style.color = '#374151';
      }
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
