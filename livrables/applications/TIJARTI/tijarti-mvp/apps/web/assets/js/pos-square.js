// POS Ultra-Moderne - Style Square Terminal
// TIJARTI Point de Vente Professionnel

const SquarePOS = {
  // État
  cart: [],
  products: [],
  customers: [],
  recentCustomers: [],
  frequentProducts: [],
  suggestions: {},
  session: null,

  // Configuration
  config: {
    taxRate: 0, // TVA 0% pour le moment
    loyaltyEnabled: true,
    suggestionsEnabled: true,
    splitPaymentEnabled: true
  },

  // Ouvrir le POS
  async open() {
    // Vérifier si le POS existe déjà dans le DOM
    const existing = document.getElementById('squarePOS');
    if (existing) {
      existing.classList.add('active');
      return;
    }

    this.cart = [];
    await this.checkSession();
    await this.loadData();
    this.render();
  },

  // Vérifier/Ouvrir session caisse
  async checkSession() {
    const sessionData = localStorage.getItem('pos_session');
    if (sessionData) {
      this.session = JSON.parse(sessionData);
    } else {
      await this.openSession();
    }
  },

  // Ouvrir nouvelle session
  async openSession() {
    const userName = 'Caissier'; // À connecter avec Auth.getUser()
    this.session = {
      id: 'session-' + Date.now(),
      user: userName,
      openedAt: new Date().toISOString(),
      initialCash: 0,
      sales: [],
      totalCash: 0,
      totalCard: 0,
      totalMobile: 0
    };
    localStorage.setItem('pos_session', JSON.stringify(this.session));
  },

  // Charger les données
  async loadData() {
    try {
      const [products, customers] = await Promise.all([
        API.get('/products'),
        API.get('/customers')
      ]);

      this.products = products;
      this.customers = customers;

      // Simuler des produits fréquents (top 8)
      this.frequentProducts = products.slice(0, 8);

      // Simuler des clients récents (top 5)
      this.recentCustomers = customers.slice(0, 5);

      // Générer suggestions "souvent acheté ensemble"
      this.generateSuggestions();

    } catch (error) {
      console.error('Erreur chargement données POS:', error);
    }
  },

  // Générer suggestions intelligentes
  generateSuggestions() {
    // Logique simple : associer des produits complémentaires
    this.suggestions = {
      1: [2, 3], // Pain → Lait, Sucre
      2: [1, 7], // Lait → Pain, Café
      5: [4, 3], // Riz → Huile, Sucre
      7: [2, 8]  // Café → Lait, Thé
    };
  },

  // Rendre l'interface
  render() {
    const html = `
      <div class="square-pos-overlay" id="squarePOS">
        <div class="square-pos-container">

          <!-- Header avec session info -->
          <div class="square-header">
            <div class="square-logo">TIJARTI POS</div>
            <div class="square-session-info">
              <div class="square-session-user">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>${this.session.user}</span>
              </div>
              <div class="square-session-time" id="sessionTime"></div>
            </div>
            <button class="square-btn-icon square-btn-close" onclick="SquarePOS.close()">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <!-- Body 3 colonnes -->
          <div class="square-body">

            <!-- Colonne 1 : Favoris & Recherche -->
            <div class="square-products-panel">

              <!-- Recherche intelligente -->
              <div class="square-search-container">
                <div class="square-search-box">
                  <svg class="square-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                  <input
                    type="text"
                    class="square-search-input"
                    id="squareSearch"
                    placeholder="Rechercher produit, client, code-barres..."
                    oninput="SquarePOS.onSearch(this.value)"
                    onkeydown="SquarePOS.onSearchKeydown(event)"
                  />
                  <button class="square-btn-scanner" onclick="SquarePOS.openScanner()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="9" y1="3" x2="9" y2="21"></line>
                      <line x1="15" y1="3" x2="15" y2="21"></line>
                    </svg>
                  </button>
                </div>

                <!-- Résultats recherche -->
                <div class="square-search-results" id="squareSearchResults" style="display: none;"></div>
              </div>

              <!-- Produits fréquents -->
              <div class="square-section">
                <div class="square-section-title">Produits fréquents</div>
                <div class="square-products-grid" id="squareFrequentProducts"></div>
              </div>

              <!-- Clients récents -->
              <div class="square-section">
                <div class="square-section-title">Clients récents</div>
                <div class="square-customers-list" id="squareRecentCustomers"></div>
              </div>

            </div>

            <!-- Colonne 2 : Panier -->
            <div class="square-cart-panel">

              <!-- Client sélectionné -->
              <div class="square-customer-badge" id="squareCustomerBadge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>Client anonyme</span>
                <button class="square-btn-change" onclick="SquarePOS.changeCustomer()">Changer</button>
              </div>

              <!-- Items du panier -->
              <div class="square-cart-items" id="squareCartItems">
                <div class="square-empty-cart">
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  <p>Panier vide</p>
                  <small>Recherchez ou sélectionnez des produits</small>
                </div>
              </div>

              <!-- Suggestions intelligentes -->
              <div class="square-suggestions" id="squareSuggestions" style="display: none;"></div>

              <!-- Actions rapides -->
              <div class="square-quick-actions">
                <button class="square-action-btn" onclick="SquarePOS.applyDiscount()">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  Remise
                </button>
                <button class="square-action-btn" onclick="SquarePOS.clearCart()">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                  Vider
                </button>
                <button class="square-action-btn" onclick="SquarePOS.openBarcodeScanner()">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="3" y1="9" x2="21" y2="9"></line>
                    <line x1="9" y1="21" x2="9" y2="9"></line>
                  </svg>
                  Scanner
                </button>
              </div>

            </div>

            <!-- Colonne 3 : Checkout -->
            <div class="square-checkout-panel">

              <!-- Résumé totaux -->
              <div class="square-totals">
                <div class="square-subtotal-line">
                  <span>Sous-total</span>
                  <span id="squareSubtotal">0 MRU</span>
                </div>
                <div class="square-discount-line" id="squareDiscountLine" style="display: none;">
                  <span>Remise</span>
                  <span id="squareDiscount">0 MRU</span>
                </div>
                <div class="square-tax-line">
                  <span>TVA (0%)</span>
                  <span id="squareTax">0 MRU</span>
                </div>
                <div class="square-total-line">
                  <span>Total</span>
                  <span id="squareTotal">0 MRU</span>
                </div>
              </div>

              <!-- Modes de paiement -->
              <div class="square-payment-section">
                <div class="square-payment-title">Mode de paiement</div>
                <div class="square-payment-grid">
                  <button class="square-payment-tile active" data-method="cash" onclick="SquarePOS.selectPayment('cash')">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="1" x2="12" y2="23"></line>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                    </svg>
                    <span>Espèces</span>
                  </button>
                  <button class="square-payment-tile" data-method="card" onclick="SquarePOS.selectPayment('card')">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                      <line x1="1" y1="10" x2="23" y2="10"></line>
                    </svg>
                    <span>Carte bancaire</span>
                  </button>
                  <button class="square-payment-tile" data-method="mobile" onclick="SquarePOS.selectPayment('mobile')">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                      <line x1="12" y1="18" x2="12.01" y2="18"></line>
                    </svg>
                    <span>Mobile Money</span>
                  </button>
                  <button class="square-payment-tile" data-method="split" onclick="SquarePOS.selectPayment('split')">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path>
                      <line x1="16" y1="11" x2="22" y2="11"></line>
                      <line x1="19" y1="8" x2="19" y2="14"></line>
                    </svg>
                    <span>Paiement partagé</span>
                  </button>
                </div>
              </div>

              <!-- Zone paiement spécifique -->
              <div id="squarePaymentZone"></div>

              <!-- Boutons d'action -->
              <div class="square-checkout-actions">
                <button class="square-btn-secondary" onclick="SquarePOS.saveDraft()">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                    <polyline points="7 3 7 8 15 8"></polyline>
                  </svg>
                  Sauvegarder
                </button>
                <button class="square-btn-primary" onclick="SquarePOS.processPayment()" id="squareCheckoutBtn">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Encaisser</span>
                </button>
              </div>

              <!-- Options reçu -->
              <div class="square-receipt-options">
                <label class="square-checkbox">
                  <input type="checkbox" id="squarePrintReceipt" checked />
                  <span>Imprimer reçu</span>
                </label>
                <label class="square-checkbox">
                  <input type="checkbox" id="squareEmailReceipt" />
                  <span>Envoyer par email</span>
                </label>
                <label class="square-checkbox">
                  <input type="checkbox" id="squareSmsReceipt" />
                  <span>Envoyer par SMS</span>
                </label>
              </div>

            </div>

          </div>

        </div>
      </div>
    `;

    // Injecter dans app-content pour ne pas cacher header et navbar
    const appContent = document.querySelector('.app-content');
    if (appContent) {
      appContent.style.position = 'relative';
      appContent.insertAdjacentHTML('beforeend', html);
    } else {
      document.body.insertAdjacentHTML('beforeend', html);
    }

    // Afficher l'overlay après injection
    setTimeout(() => {
      const overlay = document.getElementById('squarePOS');
      if (overlay) overlay.classList.add('active');
    }, 10);

    this.renderFrequentProducts();
    this.renderRecentCustomers();
    this.startSessionTimer();
  },

  // Rendre produits fréquents
  renderFrequentProducts() {
    const container = document.getElementById('squareFrequentProducts');
    container.innerHTML = this.frequentProducts.map(p => `
      <div class="square-product-tile" onclick="SquarePOS.addToCart(${p.id})">
        <div class="square-product-tile-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          </svg>
        </div>
        <div class="square-product-tile-name">${p.name}</div>
        <div class="square-product-tile-price">${(p.selling_price || 0).toLocaleString()} MRU</div>
        ${(p.current_stock || 0) < 10 ? '<div class="square-low-stock-badge">Stock bas</div>' : ''}
      </div>
    `).join('');
  },

  // Rendre clients récents
  renderRecentCustomers() {
    const container = document.getElementById('squareRecentCustomers');
    container.innerHTML = this.recentCustomers.map(c => `
      <div class="square-customer-item" onclick="SquarePOS.selectCustomer(${c.id})">
        <div class="square-customer-avatar">${c.name.charAt(0)}</div>
        <div class="square-customer-info">
          <div class="square-customer-name">${c.name}</div>
          <div class="square-customer-phone">${c.phone || ''}</div>
        </div>
        ${c.credit_balance > 0 ? `<div class="square-customer-credit">${c.credit_balance.toLocaleString()} MRU</div>` : ''}
      </div>
    `).join('');
  },

  // Timer de session
  startSessionTimer() {
    const updateTime = () => {
      const opened = new Date(this.session.openedAt);
      const now = new Date();
      const diff = now - opened;
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);

      const timeEl = document.getElementById('sessionTime');
      if (timeEl) {
        timeEl.textContent = `${hours}h ${minutes}min`;
      }
    };

    updateTime();
    setInterval(updateTime, 60000);
  },

  // Recherche intelligente
  onSearch(query) {
    const resultsDiv = document.getElementById('squareSearchResults');

    if (!query || query.length < 2) {
      resultsDiv.style.display = 'none';
      return;
    }

    const q = query.toLowerCase();
    const productResults = this.products.filter(p =>
      p.name.toLowerCase().includes(q)
    ).slice(0, 5);

    const customerResults = this.customers.filter(c =>
      c.name.toLowerCase().includes(q) || (c.phone && c.phone.includes(q))
    ).slice(0, 3);

    if (productResults.length === 0 && customerResults.length === 0) {
      resultsDiv.style.display = 'none';
      return;
    }

    let html = '';

    if (productResults.length > 0) {
      html += '<div class="square-results-section"><div class="square-results-title">Produits</div>';
      productResults.forEach(p => {
        html += `
          <div class="square-result-item" onclick="SquarePOS.addToCart(${p.id}); SquarePOS.clearSearch();">
            <div class="square-result-icon">📦</div>
            <div class="square-result-info">
              <div class="square-result-name">${p.name}</div>
              <div class="square-result-price">${(p.selling_price || 0).toLocaleString()} MRU</div>
            </div>
          </div>
        `;
      });
      html += '</div>';
    }

    if (customerResults.length > 0) {
      html += '<div class="square-results-section"><div class="square-results-title">Clients</div>';
      customerResults.forEach(c => {
        html += `
          <div class="square-result-item" onclick="SquarePOS.selectCustomer(${c.id}); SquarePOS.clearSearch();">
            <div class="square-result-icon">👤</div>
            <div class="square-result-info">
              <div class="square-result-name">${c.name}</div>
              <div class="square-result-meta">${c.phone || ''}</div>
            </div>
          </div>
        `;
      });
      html += '</div>';
    }

    resultsDiv.innerHTML = html;
    resultsDiv.style.display = 'block';
  },

  // Navigation clavier dans recherche
  onSearchKeydown(event) {
    if (event.key === 'Escape') {
      this.clearSearch();
    }
  },

  // Effacer recherche
  clearSearch() {
    document.getElementById('squareSearch').value = '';
    document.getElementById('squareSearchResults').style.display = 'none';
  },

  // Scanner code-barres (simulation)
  openScanner() {
    UI.showToast('Scanner de code-barres (simulation)', 'info');
    // TODO: Intégrer vraie caméra avec bibliothèque barcode scanner
  },

  // Sélectionner un client
  selectCustomer(customerId) {
    const customer = this.customers.find(c => c.id === customerId);
    if (!customer) return;

    this.selectedCustomer = customer;

    const badge = document.getElementById('squareCustomerBadge');
    badge.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
      <span>${customer.name}</span>
      ${customer.credit_balance > 0 ? `<span class="square-customer-credit-inline">${customer.credit_balance.toLocaleString()} MRU crédit</span>` : ''}
      <button class="square-btn-change" onclick="SquarePOS.changeCustomer()">Changer</button>
    `;
  },

  // Changer de client
  changeCustomer() {
    this.selectedCustomer = null;
    const badge = document.getElementById('squareCustomerBadge');
    badge.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
      <span>Client anonyme</span>
      <button class="square-btn-change" onclick="SquarePOS.changeCustomer()">Changer</button>
    `;
    document.getElementById('squareSearch').focus();
  },

  // Ajouter au panier
  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const inCart = this.cart.find(item => item.id === productId);
    const currentQty = inCart ? inCart.quantity : 0;

    if (currentQty >= (product.current_stock || 0)) {
      UI.showToast('Stock insuffisant', 'error');
      return;
    }

    if (inCart) {
      inCart.quantity++;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.selling_price || 0,
        quantity: 1,
        maxStock: product.current_stock || 0,
        discount: 0
      });
    }

    this.renderCart();
    this.showSuggestions(productId);
  },

  // Afficher suggestions
  showSuggestions(productId) {
    if (!this.config.suggestionsEnabled) return;

    const suggested = this.suggestions[productId];
    if (!suggested || suggested.length === 0) return;

    const container = document.getElementById('squareSuggestions');
    const products = suggested.map(id => this.products.find(p => p.id === id)).filter(Boolean);

    if (products.length === 0) return;

    container.innerHTML = `
      <div class="square-suggestions-title">Souvent acheté ensemble</div>
      <div class="square-suggestions-items">
        ${products.map(p => `
          <div class="square-suggestion-chip" onclick="SquarePOS.addToCart(${p.id})">
            <span>${p.name}</span>
            <span class="square-suggestion-price">${p.selling_price.toLocaleString()} MRU</span>
          </div>
        `).join('')}
      </div>
    `;
    container.style.display = 'block';
  },

  // Rendre le panier
  renderCart() {
    const container = document.getElementById('squareCartItems');

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="square-empty-cart">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p>Panier vide</p>
          <small>Recherchez ou sélectionnez des produits</small>
        </div>
      `;
      document.getElementById('squareSuggestions').style.display = 'none';
      this.updateTotals();
      return;
    }

    container.innerHTML = this.cart.map((item, idx) => {
      const subtotal = item.price * item.quantity;
      const discountAmount = subtotal * (item.discount / 100);
      const total = subtotal - discountAmount;

      return `
        <div class="square-cart-item">
          <div class="square-cart-item-header">
            <div class="square-cart-item-name">${item.name}</div>
            <button class="square-cart-item-remove" onclick="SquarePOS.removeItem(${idx})">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="square-cart-item-body">
            <div class="square-cart-item-controls">
              <button class="square-qty-btn" onclick="SquarePOS.updateQuantity(${idx}, -1)">−</button>
              <input
                type="number"
                class="square-qty-input"
                value="${item.quantity}"
                min="1"
                max="${item.maxStock}"
                onchange="SquarePOS.setQuantity(${idx}, this.value)"
              />
              <button class="square-qty-btn" onclick="SquarePOS.updateQuantity(${idx}, 1)">+</button>
              <span class="square-cart-item-price">${item.price.toLocaleString()} MRU</span>
            </div>
            ${item.discount > 0 ? `
              <div class="square-cart-item-discount">
                Remise ${item.discount}% (-${discountAmount.toLocaleString()} MRU)
              </div>
            ` : ''}
          </div>
          <div class="square-cart-item-total">${total.toLocaleString()} MRU</div>
        </div>
      `;
    }).join('');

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

  // Définir quantité
  setQuantity(index, value) {
    const item = this.cart[index];
    const qty = parseInt(value) || 1;

    if (qty <= 0) {
      this.removeItem(index);
      return;
    }

    if (qty > item.maxStock) {
      UI.showToast('Stock insuffisant', 'error');
      item.quantity = item.maxStock;
    } else {
      item.quantity = qty;
    }

    this.renderCart();
  },

  // Retirer article
  removeItem(index) {
    this.cart.splice(index, 1);
    this.renderCart();
  },

  // Appliquer remise
  applyDiscount() {
    if (this.cart.length === 0) {
      UI.showToast('Panier vide', 'error');
      return;
    }

    const discount = prompt('Remise en % (ex: 10 pour 10%):');
    if (!discount) return;

    const percent = parseFloat(discount);
    if (isNaN(percent) || percent < 0 || percent > 100) {
      UI.showToast('Remise invalide', 'error');
      return;
    }

    // Appliquer sur tous les articles
    this.cart.forEach(item => {
      item.discount = percent;
    });

    this.renderCart();
    UI.showToast(`Remise de ${percent}% appliquée`, 'success');
  },

  // Vider panier
  clearCart() {
    if (this.cart.length === 0) return;

    if (confirm('Vider le panier ?')) {
      this.cart = [];
      this.renderCart();
    }
  },

  openBarcodeScanner() {
    // Utiliser le scanner avec caméra si disponible
    if (window.barcodeScanner) {
      window.barcodeScanner.open(
        (barcode) => {
          this.handleScannedBarcode(barcode);
        },
        (error) => {
          UI.showToast(error, 'error');
        }
      );
    } else {
      // Fallback : saisie manuelle
      const barcode = prompt('Entrez le code-barres du produit :');
      if (barcode && barcode.trim() !== '') {
        this.handleScannedBarcode(barcode.trim());
      }
    }
  },

  handleScannedBarcode(barcode) {
    const product = this.products.find(p => p.barcode === barcode.trim());

    if (product) {
      this.addToCart(product);
      UI.showToast(`Produit ajouté : ${product.name}`, 'success');
    } else {
      UI.showToast(`Produit non trouvé avec le code-barres ${barcode}`, 'error');
    }
  },

  // Mettre à jour totaux
  updateTotals() {
    const subtotal = this.cart.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    const totalDiscount = this.cart.reduce((sum, item) => {
      const itemSubtotal = item.price * item.quantity;
      return sum + (itemSubtotal * (item.discount / 100));
    }, 0);

    const tax = 0; // TVA 0%
    const total = subtotal - totalDiscount + tax;

    document.getElementById('squareSubtotal').textContent = `${subtotal.toLocaleString()} MRU`;
    document.getElementById('squareTax').textContent = `${tax.toLocaleString()} MRU`;
    document.getElementById('squareTotal').textContent = `${total.toLocaleString()} MRU`;

    if (totalDiscount > 0) {
      document.getElementById('squareDiscountLine').style.display = 'flex';
      document.getElementById('squareDiscount').textContent = `-${totalDiscount.toLocaleString()} MRU`;
    } else {
      document.getElementById('squareDiscountLine').style.display = 'none';
    }
  },

  // Sélectionner mode paiement
  selectPayment(method) {
    document.querySelectorAll('.square-payment-tile').forEach(btn => {
      btn.classList.remove('active');
    });

    const btn = document.querySelector(`[data-method="${method}"]`);
    if (btn) btn.classList.add('active');

    const zone = document.getElementById('squarePaymentZone');

    if (method === 'cash') {
      zone.innerHTML = this.renderCashPayment();
    } else if (method === 'split') {
      zone.innerHTML = this.renderSplitPayment();
    } else {
      zone.innerHTML = '';
    }
  },

  // Zone paiement espèces
  renderCashPayment() {
    const total = this.getTotal();
    return `
      <div class="square-cash-zone">
        <label class="square-input-label">Montant reçu</label>
        <input
          type="number"
          class="square-cash-input"
          id="squareCashReceived"
          placeholder="0"
          oninput="SquarePOS.calculateChange()"
        />
        <div class="square-cash-shortcuts">
          ${[5000, 10000, 20000, 50000].map(amount => `
            <button class="square-cash-shortcut" onclick="document.getElementById('squareCashReceived').value=${amount}; SquarePOS.calculateChange();">
              ${(amount / 1000).toLocaleString()}k
            </button>
          `).join('')}
        </div>
        <div class="square-change-display" id="squareChangeDisplay" style="display: none;"></div>
      </div>
    `;
  },

  // Calculer rendu
  calculateChange() {
    const total = this.getTotal();
    const received = parseFloat(document.getElementById('squareCashReceived')?.value || 0);
    const change = received - total;

    const display = document.getElementById('squareChangeDisplay');
    if (!display) return;

    if (received >= total && received > 0) {
      display.innerHTML = `
        <div class="square-change-label">À rendre au client</div>
        <div class="square-change-value">${change.toLocaleString()} MRU</div>
      `;
      display.style.display = 'block';
    } else {
      display.style.display = 'none';
    }
  },

  // Zone paiement partagé
  renderSplitPayment() {
    const total = this.getTotal();
    return `
      <div class="square-split-zone">
        <div class="square-split-info">
          <div class="square-split-total">${total.toLocaleString()} MRU à partager</div>
          <input type="number" class="square-split-input" id="squareSplitCount" value="2" min="2" max="10" />
          <div class="square-split-label">personnes</div>
        </div>
        <div class="square-split-amount" id="squareSplitAmount">
          ${(total / 2).toLocaleString()} MRU par personne
        </div>
        <button class="square-btn-split-calc" onclick="SquarePOS.calculateSplit()">Recalculer</button>
      </div>
    `;
  },

  // Calculer paiement partagé
  calculateSplit() {
    const total = this.getTotal();
    const count = parseInt(document.getElementById('squareSplitCount')?.value || 2);
    const perPerson = total / count;

    document.getElementById('squareSplitAmount').textContent = `${perPerson.toLocaleString()} MRU par personne`;
  },

  // Obtenir total
  getTotal() {
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = this.cart.reduce((sum, item) => {
      const itemSubtotal = item.price * item.quantity;
      return sum + (itemSubtotal * (item.discount / 100));
    }, 0);
    return subtotal - discount;
  },

  // Sauvegarder brouillon
  saveDraft() {
    if (this.cart.length === 0) {
      UI.showToast('Panier vide', 'error');
      return;
    }

    const draft = {
      cart: this.cart,
      customer: this.selectedCustomer,
      timestamp: new Date().toISOString()
    };

    localStorage.setItem('pos_draft', JSON.stringify(draft));
    UI.showToast('Brouillon sauvegardé', 'success');
  },

  // Traiter le paiement
  async processPayment() {
    if (this.cart.length === 0) {
      UI.showToast('Panier vide', 'error');
      return;
    }

    const method = document.querySelector('.square-payment-tile.active')?.dataset.method || 'cash';
    const paymentMap = {
      'cash': 'cash',
      'card': 'bank_transfer',
      'mobile': 'mobile_money',
      'split': 'cash' // Pour le moment, on enregistre comme cash
    };

    const saleData = {
      customer_id: this.selectedCustomer?.id || null,
      payment_method: paymentMap[method],
      items: this.cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      }))
    };

    try {
      const btn = document.getElementById('squareCheckoutBtn');
      btn.disabled = true;
      btn.innerHTML = '<span>Traitement...</span>';

      await API.post('/sales', saleData);

      // Enregistrer dans la session
      this.session.sales.push({
        id: 'sale-' + Date.now(),
        amount: this.getTotal(),
        method: method,
        timestamp: new Date().toISOString()
      });

      if (method === 'cash') {
        this.session.totalCash += this.getTotal();
      } else if (method === 'card') {
        this.session.totalCard += this.getTotal();
      } else if (method === 'mobile') {
        this.session.totalMobile += this.getTotal();
      }

      localStorage.setItem('pos_session', JSON.stringify(this.session));

      // Afficher succès
      this.showSuccessReceipt();

    } catch (error) {
      console.error('Erreur paiement:', error);
      UI.showToast('Erreur lors du paiement', 'error');

      const btn = document.getElementById('squareCheckoutBtn');
      btn.disabled = false;
      btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Encaisser</span>';
    }
  },

  // Afficher reçu de succès
  showSuccessReceipt() {
    const total = this.getTotal();

    // Animation de succès
    const overlay = document.querySelector('.square-pos-overlay');
    overlay.innerHTML = `
      <div class="square-success-screen">
        <div class="square-success-checkmark">
          <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <div class="square-success-title">Paiement réussi !</div>
        <div class="square-success-amount">${total.toLocaleString()} MRU</div>
        <div class="square-success-actions">
          <button class="square-btn-secondary" onclick="SquarePOS.close()">Fermer</button>
          <button class="square-btn-primary" onclick="SquarePOS.newSale()">Nouvelle vente</button>
        </div>
      </div>
    `;

    // Rafraîchir le dashboard après 2s
    setTimeout(() => {
      if (typeof Dashboard !== 'undefined') {
        Dashboard.init();
      }
    }, 2000);
  },

  // Nouvelle vente
  newSale() {
    this.cart = [];
    this.selectedCustomer = null;
    document.querySelector('.square-pos-overlay').remove();
    this.open();
  },

  // Fermer POS
  close() {
    const modal = document.getElementById('squarePOS');
    if (modal) {
      modal.classList.remove('active');
      // Supprimer après l'animation de fermeture
      setTimeout(() => modal.remove(), 200);
    }
  }
};
