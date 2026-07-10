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
    // Créer une interface à onglets pour gérer les produits
    // autoOpenNew = true ouvre automatiquement l'onglet Nouveau produit
    const formHTML = `
      <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" id="productFormContainer">
        <h3 style="margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Gestion Produits</h3>

        <!-- Onglets -->
        <div style="display: flex; gap: 8px; margin-bottom: 24px; border-bottom: 2px solid #e5e7eb;">
          <button onclick="Products.switchTab('existing')" id="tabExisting"
            style="padding: 12px 24px; background: none; border: none; border-bottom: 3px solid ${autoOpenNew ? 'transparent' : '#3b82f6'}; color: ${autoOpenNew ? '#6b7280' : '#3b82f6'}; font-weight: ${autoOpenNew ? '500' : '600'}; cursor: pointer; margin-bottom: -2px;">
            Produit existant
          </button>
          <button onclick="Products.switchTab('new')" id="tabNew"
            style="padding: 12px 24px; background: none; border: none; border-bottom: 3px solid ${autoOpenNew ? '#3b82f6' : 'transparent'}; color: ${autoOpenNew ? '#3b82f6' : '#6b7280'}; font-weight: ${autoOpenNew ? '600' : '500'}; cursor: pointer; margin-bottom: -2px;">
            Nouveau produit
          </button>
        </div>

        <!-- Contenu Onglet 1: Produit existant -->
        <div id="contentExisting" style="display: ${autoOpenNew ? 'none' : 'block'};">
          <div style="display: grid; gap: 16px;">
            <!-- Sélection du produit -->
            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Sélectionner un produit *</label>
              <select id="existingProductSelect" onchange="Products.onProductSelected()"
                style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                <option value="">-- Choisir un produit --</option>
              </select>
            </div>

            <!-- Info produit sélectionné -->
            <div id="selectedProductInfo" style="display: none; background: #f9fafb; padding: 12px; border-radius: 8px; font-size: 13px;">
              <div style="color: #6b7280;">Stock actuel: <span id="currentStock" style="font-weight: 600; color: #111827;">-</span></div>
              <div style="color: #6b7280; margin-top: 4px;">Prix actuel: <span id="currentPrice" style="font-weight: 600; color: #111827;">-</span> MRU</div>
            </div>

            <!-- Action à effectuer -->
            <div id="actionSection" style="display: none;">
              <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Action à effectuer *</label>
              <select id="productAction" onchange="Products.onActionSelected()"
                style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                <option value="">-- Choisir une action --</option>
                <option value="restock">➕ Réapprovisionner (achat/réception)</option>
                <option value="adjust">🔧 Corriger le stock (erreur de comptage)</option>
                <option value="loss">⚠️ Déclarer une perte/dégradation</option>
                <option value="price">💰 Modifier le prix de vente</option>
              </select>
            </div>

            <!-- Formulaire selon l'action -->
            <div id="actionForm" style="display: none;">
              <!-- Formulaire Réapprovisionner -->
              <div id="formRestock" style="display: none;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px;">
                  <div>
                    <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Quantité à ajouter *</label>
                    <input type="number" id="restockQuantity" placeholder="0" min="1"
                      style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
                  </div>
                  <div>
                    <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Prix d'achat unitaire (optionnel)</label>
                    <input type="number" id="restockPrice" placeholder="0" min="0"
                      style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
                  </div>
                </div>
              </div>

              <!-- Formulaire Corriger -->
              <div id="formAdjust" style="display: none; margin-top: 16px;">
                <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Nouveau stock correct *</label>
                <input type="number" id="adjustQuantity" placeholder="0" min="0"
                  style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
                <div style="font-size: 12px; color: #6b7280; margin-top: 4px;">Entrez la quantité réelle après recomptage</div>
              </div>

              <!-- Formulaire Perte -->
              <div id="formLoss" style="display: none; margin-top: 16px;">
                <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Quantité perdue *</label>
                <input type="number" id="lossQuantity" placeholder="0" min="1"
                  style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
                <div style="font-size: 12px; color: #ef4444; margin-top: 4px;">Cette quantité sera déduite du stock</div>
              </div>

              <!-- Formulaire Prix -->
              <div id="formPrice" style="display: none; margin-top: 16px;">
                <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Nouveau prix de vente (MRU) *</label>
                <input type="number" id="newPrice" placeholder="0" min="0"
                  style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
              </div>

              <!-- Boutons d'action -->
              <div style="display: flex; gap: 12px; margin-top: 20px;">
                <button onclick="Products.hideAddForm()"
                  style="flex: 1; padding: 12px; background: #f3f4f6; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;">
                  Annuler
                </button>
                <button onclick="Products.submitExistingProductAction()"
                  style="flex: 1; padding: 12px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;">
                  Valider
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Contenu Onglet 2: Nouveau produit -->
        <div id="contentNew" style="display: ${autoOpenNew ? 'block' : 'none'};">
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

      // Charger la liste des produits dans le select
      this.loadProductsIntoSelect();

      // Si autoOpenNew, focus sur le champ Nom du produit
      if (autoOpenNew) {
        setTimeout(() => {
          const nameInput = document.getElementById('newProductName');
          if (nameInput) {
            nameInput.focus();
            nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 200);
      }
    }
  },

  switchTab(tab) {
    // Mettre à jour les onglets
    const tabExisting = document.getElementById('tabExisting');
    const tabNew = document.getElementById('tabNew');
    const contentExisting = document.getElementById('contentExisting');
    const contentNew = document.getElementById('contentNew');

    if (tab === 'existing') {
      tabExisting.style.borderBottom = '3px solid #3b82f6';
      tabExisting.style.color = '#3b82f6';
      tabExisting.style.fontWeight = '600';
      tabNew.style.borderBottom = '3px solid transparent';
      tabNew.style.color = '#6b7280';
      tabNew.style.fontWeight = '500';
      contentExisting.style.display = 'block';
      contentNew.style.display = 'none';
    } else {
      tabNew.style.borderBottom = '3px solid #3b82f6';
      tabNew.style.color = '#3b82f6';
      tabNew.style.fontWeight = '600';
      tabExisting.style.borderBottom = '3px solid transparent';
      tabExisting.style.color = '#6b7280';
      tabExisting.style.fontWeight = '500';
      contentNew.style.display = 'block';
      contentExisting.style.display = 'none';
      // Focus sur le champ nom
      setTimeout(() => {
        document.getElementById('newProductName')?.focus();
      }, 100);
    }
  },

  loadProductsIntoSelect() {
    const select = document.getElementById('existingProductSelect');
    if (!select) return;

    const products = typeof MOCK_MODE !== 'undefined' && MOCK_MODE ? MOCK_DATA.products : [];

    select.innerHTML = '<option value="">-- Choisir un produit --</option>' +
      products.map(p => `<option value="${p.id}">${p.name} (Stock: ${p.stock_quantity} ${p.unit})</option>`).join('');
  },

  onProductSelected() {
    const select = document.getElementById('existingProductSelect');
    const productId = parseInt(select?.value);

    if (!productId) {
      document.getElementById('selectedProductInfo').style.display = 'none';
      document.getElementById('actionSection').style.display = 'none';
      document.getElementById('actionForm').style.display = 'none';
      return;
    }

    const products = typeof MOCK_MODE !== 'undefined' && MOCK_MODE ? MOCK_DATA.products : [];
    const product = products.find(p => p.id === productId);

    if (product) {
      document.getElementById('currentStock').textContent = `${product.stock_quantity} ${product.unit}`;
      document.getElementById('currentPrice').textContent = product.price;
      document.getElementById('selectedProductInfo').style.display = 'block';
      document.getElementById('actionSection').style.display = 'block';
    }
  },

  onActionSelected() {
    const action = document.getElementById('productAction')?.value;

    // Cacher tous les formulaires
    document.getElementById('formRestock').style.display = 'none';
    document.getElementById('formAdjust').style.display = 'none';
    document.getElementById('formLoss').style.display = 'none';
    document.getElementById('formPrice').style.display = 'none';
    document.getElementById('actionForm').style.display = 'none';

    if (!action) return;

    // Afficher le bon formulaire
    document.getElementById('actionForm').style.display = 'block';
    const formId = 'form' + action.charAt(0).toUpperCase() + action.slice(1);
    document.getElementById(formId).style.display = 'block';
  },

  async submitExistingProductAction() {
    const productId = parseInt(document.getElementById('existingProductSelect')?.value);
    const action = document.getElementById('productAction')?.value;

    if (!productId || !action) {
      UI.showToast('Sélectionnez un produit et une action', 'error');
      return;
    }

    const products = typeof MOCK_MODE !== 'undefined' && MOCK_MODE ? MOCK_DATA.products : [];
    const product = products.find(p => p.id === productId);

    if (!product) {
      UI.showToast('Produit introuvable', 'error');
      return;
    }

    try {
      UI.showLoader();

      if (action === 'restock') {
        const qty = parseInt(document.getElementById('restockQuantity')?.value);
        if (!qty || qty <= 0) {
          UI.showToast('Quantité invalide', 'error');
          UI.hideLoader();
          return;
        }
        product.stock_quantity += qty;
        UI.showToast(`+${qty} ${product.unit} ajoutés au stock`, 'success');

      } else if (action === 'adjust') {
        const newQty = parseInt(document.getElementById('adjustQuantity')?.value);
        if (isNaN(newQty) || newQty < 0) {
          UI.showToast('Quantité invalide', 'error');
          UI.hideLoader();
          return;
        }
        const diff = newQty - product.stock_quantity;
        product.stock_quantity = newQty;
        UI.showToast(`Stock corrigé (${diff > 0 ? '+' : ''}${diff})`, 'success');

      } else if (action === 'loss') {
        const qty = parseInt(document.getElementById('lossQuantity')?.value);
        if (!qty || qty <= 0) {
          UI.showToast('Quantité invalide', 'error');
          UI.hideLoader();
          return;
        }
        product.stock_quantity -= qty;
        UI.showToast(`-${qty} ${product.unit} (perte déclarée)`, 'success');

      } else if (action === 'price') {
        const newPrice = parseInt(document.getElementById('newPrice')?.value);
        if (!newPrice || newPrice <= 0) {
          UI.showToast('Prix invalide', 'error');
          UI.hideLoader();
          return;
        }
        product.price = newPrice;
        UI.showToast('Prix mis à jour', 'success');
      }

      this.hideAddForm();
      await this.loadProducts();

    } catch (error) {
      console.error('Erreur:', error);
      UI.showToast('Erreur lors de l\'opération', 'error');
    } finally {
      UI.hideLoader();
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
