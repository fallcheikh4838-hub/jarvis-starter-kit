// Système POS Moderne pour TIJARTI

const POS = {
  cart: [],
  products: [],
  categories: [],
  selectedCategory: 'all',
  searchQuery: '',

  // Ouvrir la caisse moderne
  open() {
    this.cart = [];
    this.loadProducts();
    this.render();
  },

  // Charger les produits
  async loadProducts() {
    try {
      const data = await API.get('/products');
      this.products = data;
      this.extractCategories();
      this.renderProducts();
    } catch (error) {
      console.error('Erreur chargement produits:', error);
    }
  },

  // Extraire les catégories uniques
  extractCategories() {
    const cats = new Set();
    this.products.forEach(p => {
      if (p.category && p.category.name) {
        cats.add(p.category.name);
      }
    });
    this.categories = ['Tous', ...Array.from(cats)];
  },

  // Rendre le HTML principal
  render() {
    const modalHTML = `
      <div class="modal-overlay pos-overlay" id="modalPOS">
        <div class="pos-container">
          <!-- Header -->
          <div class="pos-header">
            <div class="pos-title">Point de Vente</div>
            <button class="pos-close" onclick="POS.close()">&times;</button>
          </div>

          <!-- Body 2 colonnes -->
          <div class="pos-body">
            <!-- Colonne Gauche : Produits -->
            <div class="pos-products-panel">
              <!-- Recherche -->
              <div class="pos-search-bar">
                <input
                  type="text"
                  class="pos-search-input"
                  id="posSearchInput"
                  placeholder="Rechercher un produit (nom, code-barres)..."
                  oninput="POS.onSearch(this.value)"
                />
                <svg class="pos-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>

              <!-- Filtres Catégories -->
              <div class="pos-categories" id="posCategories">
                <!-- Généré dynamiquement -->
              </div>

              <!-- Grille Produits -->
              <div class="pos-products-grid" id="posProductsGrid">
                <!-- Généré dynamiquement -->
              </div>
            </div>

            <!-- Colonne Droite : Panier & Checkout -->
            <div class="pos-cart-panel">
              <!-- Client -->
              <div class="pos-customer-select">
                <label class="pos-label">Client</label>
                <select class="pos-select" id="posCustomer">
                  <option value="">Client anonyme</option>
                </select>
              </div>

              <!-- Panier -->
              <div class="pos-cart-items" id="posCartItems">
                <div class="pos-empty-cart">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  <p>Panier vide</p>
                  <small>Sélectionnez des produits</small>
                </div>
              </div>

              <!-- Résumé & Total -->
              <div class="pos-summary">
                <div class="pos-summary-line">
                  <span>Sous-total</span>
                  <span id="posSubtotal">0 MRU</span>
                </div>
                <div class="pos-summary-line pos-total-line">
                  <span>Total</span>
                  <span id="posTotal">0 MRU</span>
                </div>
              </div>

              <!-- Paiement -->
              <div class="pos-payment">
                <label class="pos-label">Mode de paiement</label>
                <div class="pos-payment-methods">
                  <button class="pos-payment-btn active" data-method="cash" onclick="POS.selectPayment('cash')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="1" x2="12" y2="23"></line>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                    </svg>
                    <span>Espèces</span>
                  </button>
                  <button class="pos-payment-btn" data-method="card" onclick="POS.selectPayment('card')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                      <line x1="1" y1="10" x2="23" y2="10"></line>
                    </svg>
                    <span>Carte</span>
                  </button>
                  <button class="pos-payment-btn" data-method="mobile" onclick="POS.selectPayment('mobile')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                      <line x1="12" y1="18" x2="12.01" y2="18"></line>
                    </svg>
                    <span>Mobile Money</span>
                  </button>
                </div>
              </div>

              <!-- Calculateur Rendu (si espèces) -->
              <div class="pos-cash-calculator" id="posCashCalc" style="display: none;">
                <label class="pos-label">Montant reçu</label>
                <input
                  type="number"
                  class="pos-cash-input"
                  id="posCashReceived"
                  placeholder="0"
                  oninput="POS.calculateChange()"
                />
                <div class="pos-change" id="posChange"></div>
              </div>

              <!-- Bouton Valider -->
              <button class="pos-checkout-btn" onclick="POS.checkout()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Valider la vente</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.loadCustomers();
    this.renderCategories();
    this.renderProducts();
  },

  // Charger les clients
  async loadCustomers() {
    try {
      const customers = await API.get('/customers');
      const select = document.getElementById('posCustomer');

      customers.forEach(c => {
        const option = document.createElement('option');
        option.value = c.id;
        option.textContent = `${c.name} - ${c.phone || ''}`;
        select.appendChild(option);
      });
    } catch (error) {
      console.error('Erreur chargement clients:', error);
    }
  },

  // Rendre les catégories
  renderCategories() {
    const container = document.getElementById('posCategories');
    container.innerHTML = this.categories.map(cat => `
      <button
        class="pos-category-btn ${cat === 'Tous' ? 'active' : ''}"
        onclick="POS.filterByCategory('${cat}')"
      >
        ${cat}
      </button>
    `).join('');
  },

  // Rendre les produits
  renderProducts() {
    const container = document.getElementById('posProductsGrid');

    let filtered = this.products;

    // Filtrer par catégorie
    if (this.selectedCategory !== 'all' && this.selectedCategory !== 'Tous') {
      filtered = filtered.filter(p =>
        p.category && p.category.name === this.selectedCategory
      );
    }

    // Filtrer par recherche
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query)
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = '<div class="pos-no-products">Aucun produit trouvé</div>';
      return;
    }

    container.innerHTML = filtered.map(p => `
      <div class="pos-product-card" onclick="POS.addToCart(${p.id})">
        <div class="pos-product-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          </svg>
        </div>
        <div class="pos-product-name">${p.name}</div>
        <div class="pos-product-stock">Stock: ${p.current_stock || 0}</div>
        <div class="pos-product-price">${(p.selling_price || 0).toLocaleString()} MRU</div>
      </div>
    `).join('');
  },

  // Filtrer par catégorie
  filterByCategory(category) {
    this.selectedCategory = category;

    // Mettre à jour les boutons actifs
    document.querySelectorAll('.pos-category-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.textContent.trim() === category) {
        btn.classList.add('active');
      }
    });

    this.renderProducts();
  },

  // Recherche
  onSearch(query) {
    this.searchQuery = query;
    this.renderProducts();
  },

  // Ajouter au panier
  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    // Vérifier stock
    const inCart = this.cart.find(item => item.id === productId);
    const currentQty = inCart ? inCart.quantity : 0;

    if (currentQty >= (product.current_stock || 0)) {
      UI.showToast('Stock insuffisant', 'error');
      return;
    }

    // Ajouter ou incrémenter
    if (inCart) {
      inCart.quantity++;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.selling_price || 0,
        quantity: 1,
        maxStock: product.current_stock || 0
      });
    }

    this.renderCart();
  },

  // Rendre le panier
  renderCart() {
    const container = document.getElementById('posCartItems');

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="pos-empty-cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p>Panier vide</p>
          <small>Sélectionnez des produits</small>
        </div>
      `;
      this.updateTotals();
      return;
    }

    container.innerHTML = this.cart.map((item, idx) => `
      <div class="pos-cart-item">
        <div class="pos-cart-item-info">
          <div class="pos-cart-item-name">${item.name}</div>
          <div class="pos-cart-item-price">${item.price.toLocaleString()} MRU</div>
        </div>
        <div class="pos-cart-item-controls">
          <button class="pos-qty-btn" onclick="POS.updateQuantity(${idx}, -1)">−</button>
          <span class="pos-qty">${item.quantity}</span>
          <button class="pos-qty-btn" onclick="POS.updateQuantity(${idx}, 1)">+</button>
          <button class="pos-remove-btn" onclick="POS.removeItem(${idx})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
        <div class="pos-cart-item-total">${(item.price * item.quantity).toLocaleString()} MRU</div>
      </div>
    `).join('');

    this.updateTotals();
  },

  // Mettre à jour quantité
  updateQuantity(index, delta) {
    const item = this.cart[index];
    const newQty = item.quantity + delta;

    if (newQty <= 0) {
      this.removeItem(index);
      return;
    }

    if (newQty > item.maxStock) {
      UI.showToast('Stock insuffisant', 'error');
      return;
    }

    item.quantity = newQty;
    this.renderCart();
  },

  // Retirer un article
  removeItem(index) {
    this.cart.splice(index, 1);
    this.renderCart();
  },

  // Mettre à jour les totaux
  updateTotals() {
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('posSubtotal').textContent = `${subtotal.toLocaleString()} MRU`;
    document.getElementById('posTotal').textContent = `${subtotal.toLocaleString()} MRU`;

    // Recalculer le rendu si espèces
    const method = document.querySelector('.pos-payment-btn.active')?.dataset.method;
    if (method === 'cash') {
      this.calculateChange();
    }
  },

  // Sélectionner mode de paiement
  selectPayment(method) {
    document.querySelectorAll('.pos-payment-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    const btn = document.querySelector(`[data-method="${method}"]`);
    if (btn) btn.classList.add('active');

    // Afficher/masquer calculateur espèces
    const cashCalc = document.getElementById('posCashCalc');
    if (method === 'cash') {
      cashCalc.style.display = 'block';
      this.calculateChange();
    } else {
      cashCalc.style.display = 'none';
    }
  },

  // Calculer le rendu
  calculateChange() {
    const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const received = parseFloat(document.getElementById('posCashReceived')?.value || 0);
    const change = received - total;

    const changeDiv = document.getElementById('posChange');
    if (received >= total && received > 0) {
      changeDiv.innerHTML = `
        <div class="pos-change-label">À rendre</div>
        <div class="pos-change-value">${change.toLocaleString()} MRU</div>
      `;
      changeDiv.style.display = 'block';
    } else {
      changeDiv.style.display = 'none';
    }
  },

  // Valider la vente
  async checkout() {
    if (this.cart.length === 0) {
      UI.showToast('Panier vide', 'error');
      return;
    }

    const customerId = document.getElementById('posCustomer').value || null;
    const method = document.querySelector('.pos-payment-btn.active')?.dataset.method || 'cash';

    // Mapper les méthodes
    const paymentMap = {
      'cash': 'cash',
      'card': 'bank_transfer',
      'mobile': 'mobile_money'
    };

    const saleData = {
      customer_id: customerId,
      payment_method: paymentMap[method],
      items: this.cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      }))
    };

    try {
      UI.showToast('Enregistrement de la vente...');
      await API.post('/sales', saleData);
      UI.showToast('Vente enregistrée avec succès !', 'success');

      this.close();

      // Rafraîchir le dashboard
      if (typeof Dashboard !== 'undefined') {
        Dashboard.init();
      }
    } catch (error) {
      console.error('Erreur checkout:', error);
      UI.showToast('Erreur lors de la vente', 'error');
    }
  },

  // Fermer la caisse
  close() {
    const modal = document.getElementById('modalPOS');
    if (modal) modal.remove();
  }
};
