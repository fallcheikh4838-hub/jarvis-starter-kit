// Gestion de l'écran Caisse
const Caisse = {
  cart: [],
  selectedCustomer: null,
  products: [],
  customers: [],

  async init() {
    await this.loadData();
    this.render();
    this.attachEvents();
  },

  async loadData() {
    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        // Normaliser les données MOCK pour correspondre au format attendu
        this.products = (MOCK_DATA.products || []).map(p => ({
          id: p.id,
          name: p.name,
          selling_price: p.price || p.selling_price,
          current_stock: p.stock_quantity !== undefined ? p.stock_quantity : p.current_stock,
          unit: p.unit,
          category: p.category
        }));

        this.customers = (MOCK_DATA.customers || []).map(c => ({
          id: c.id,
          name: c.full_name || c.name,
          phone: c.phone,
          credit_balance: c.credit_balance || 0,
          credit_limit: c.credit_limit || 0
        }));
      } else {
        // Mode API réel
        const productsResponse = await api.get(CONFIG.ENDPOINTS.PRODUCTS);
        const customersResponse = await api.get(CONFIG.ENDPOINTS.CUSTOMERS);

        this.products = productsResponse.success ? productsResponse.data : [];
        this.customers = customersResponse.success ? customersResponse.data : [];
      }

      console.log('✅ Produits chargés:', this.products.length);
      console.log('✅ Clients chargés:', this.customers.length);
      if (this.products.length > 0) {
        console.log('Premier produit:', this.products[0]);
      }
      if (this.customers.length > 0) {
        console.log('Premier client:', this.customers[0]);
      }

      if (this.products.length === 0) {
        console.warn('⚠️ Aucun produit chargé');
      }
      if (this.customers.length === 0) {
        console.warn('⚠️ Aucun client chargé');
      }
    } catch (error) {
      console.error('❌ Erreur chargement données caisse:', error);
      this.products = [];
      this.customers = [];
      UI.showToast('Erreur de chargement', 'error');
    }
  },

  render() {
    const container = document.getElementById('caisseContent');
    if (!container) return;

    container.innerHTML = `
      <div class="square-body">
        <!-- Colonne 1 : Produits & Recherche -->
        <div class="square-products-panel">
          <div class="square-search-container">
            <div class="square-search-box">
              <svg class="square-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="text" class="square-search-input" id="caisseSearchProduct" placeholder="Rechercher produit, client..." oninput="Caisse.filterProducts(this.value)" />
            </div>
          </div>

          <div class="square-section">
            <div class="square-section-title">Produits disponibles</div>
            <div class="square-products-grid" id="caisseProductsGrid"></div>
          </div>
        </div>

        <!-- Colonne 2 : Panier -->
        <div class="square-cart-panel">
          <!-- Sélection Client - Design Élégant -->
          <div class="client-select-elegant" id="caisseClientSelectContainer">
            <div class="client-select-elegant-trigger" onclick="Caisse.toggleClientDropdown()">
              <div class="client-avatar-elegant">CA</div>
              <div class="client-info-elegant">
                <div class="client-name-elegant">Client anonyme</div>
                <div class="client-credit-elegant">Sélectionner un client</div>
              </div>
              <svg class="select-icon-elegant" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
            <div class="client-dropdown-list" id="caisseClientDropdownList" style="display: none;">
              <div class="client-dropdown-item" onclick="Caisse.selectCustomer(null)">
                <div class="client-avatar-elegant">CA</div>
                <div class="client-info-elegant">
                  <div class="client-name-elegant">Client anonyme</div>
                  <div class="client-credit-elegant">Aucun crédit</div>
                </div>
              </div>
              ${this.customers.map(c => {
                const initials = c.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                const creditText = c.credit_balance > 0 ? `${c.credit_balance.toLocaleString()} MRU` : 'Aucun crédit';
                const creditClass = c.credit_balance > 0 ? 'has-credit' : '';
                return `
                  <div class="client-dropdown-item" onclick="Caisse.selectCustomer(${c.id})">
                    <div class="client-avatar-elegant">${initials}</div>
                    <div class="client-info-elegant">
                      <div class="client-name-elegant">${c.name}</div>
                      <div class="client-credit-elegant ${creditClass}">${creditText}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="square-cart-items" id="caisseCartItems">
            <div class="square-empty-cart">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <p>Panier vide</p>
              <small>Sélectionnez des produits</small>
            </div>
          </div>

          <div class="square-quick-actions">
            <button class="square-action-btn" onclick="Caisse.clearCart()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              Vider
            </button>
            <button class="square-action-btn" onclick="Caisse.openBarcodeScanner()">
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
          <div class="square-totals">
            <div class="square-subtotal-line">
              <span>Sous-total</span>
              <span id="caisseSubtotal">0 MRU</span>
            </div>
            <div class="square-tax-line">
              <span>TVA (0%)</span>
              <span id="caisseTax">0 MRU</span>
            </div>
            <div class="square-total-line">
              <span>Total</span>
              <span id="caisseTotal">0 MRU</span>
            </div>
          </div>

          <div class="square-payment-section">
            <div class="square-payment-grid">
              <button class="square-payment-tile active" data-method="cash" onclick="Caisse.selectPayment('cash')">
                <div class="payment-icon">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                  </svg>
                </div>
                <span class="payment-label">Espèces</span>
              </button>
              <button class="square-payment-tile" data-method="mobile" onclick="Caisse.selectPayment('mobile')">
                <div class="payment-icon">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                    <line x1="12" y1="18" x2="12.01" y2="18"></line>
                  </svg>
                </div>
                <span class="payment-label">Mobile Money</span>
              </button>
              <button class="square-payment-tile" data-method="credit" onclick="Caisse.selectPayment('credit')">
                <div class="payment-icon">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="4" y="2" width="16" height="20" rx="2"></rect>
                    <rect x="7" y="6" width="10" height="4" rx="1"></rect>
                    <line x1="8" y1="14" x2="8" y2="14"></line>
                    <line x1="12" y1="14" x2="12" y2="14"></line>
                    <line x1="16" y1="14" x2="16" y2="14"></line>
                    <line x1="8" y1="17" x2="8" y2="17"></line>
                    <line x1="12" y1="17" x2="12" y2="17"></line>
                    <line x1="16" y1="17" x2="16" y2="17"></line>
                  </svg>
                </div>
                <span class="payment-label">À crédit</span>
              </button>
            </div>
          </div>

          <div class="square-checkout-actions">
            <button class="square-btn-primary" onclick="Caisse.checkout()" id="caisseCheckoutBtn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Encaisser</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.renderProducts();
  },

  renderProducts() {
    const grid = document.getElementById('caisseProductsGrid');
    if (!grid) return;

    grid.innerHTML = this.products.map(p => `
      <div class="square-product-tile" onclick="Caisse.addToCart(${p.id})">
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

  toggleClientDropdown() {
    const dropdown = document.getElementById('caisseClientDropdownList');
    if (!dropdown) return;

    const isVisible = dropdown.style.display === 'block';
    dropdown.style.display = isVisible ? 'none' : 'block';

    // Fermer au clic extérieur
    if (!isVisible) {
      setTimeout(() => {
        const closeOnClickOutside = (e) => {
          if (!e.target.closest('.client-select-elegant')) {
            dropdown.style.display = 'none';
            document.removeEventListener('click', closeOnClickOutside);
          }
        };
        document.addEventListener('click', closeOnClickOutside);
      }, 10);
    }
  },

  selectCustomer(customerId) {
    // Fermer le dropdown
    const dropdown = document.getElementById('caisseClientDropdownList');
    if (dropdown) dropdown.style.display = 'none';

    // Convertir en nombre si c'est une string
    const id = customerId ? parseInt(customerId) : null;

    const trigger = document.querySelector('.client-select-elegant-trigger');
    if (!trigger) return;

    if (!id) {
      this.selectedCustomer = null;
      console.log('✅ Client sélectionné : Anonyme');

      // Réinitialiser l'affichage
      trigger.innerHTML = `
        <div class="client-avatar-elegant">CA</div>
        <div class="client-info-elegant">
          <div class="client-name-elegant">Client anonyme</div>
          <div class="client-credit-elegant">Sélectionner un client</div>
        </div>
        <svg class="select-icon-elegant" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      `;
      return;
    }

    const customer = this.customers.find(c => c.id === id);
    if (!customer) {
      console.warn('⚠️ Client non trouvé:', id);
      return;
    }

    this.selectedCustomer = customer;
    console.log('✅ Client sélectionné:', customer.name, `(Crédit: ${customer.credit_balance} MRU)`);

    // Mettre à jour l'affichage élégant
    const initials = customer.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const creditText = customer.credit_balance > 0
      ? `${customer.credit_balance.toLocaleString()} MRU crédit`
      : 'Aucun crédit';
    const creditClass = customer.credit_balance > 0 ? 'has-credit' : '';

    trigger.innerHTML = `
      <div class="client-avatar-elegant">${initials}</div>
      <div class="client-info-elegant">
        <div class="client-name-elegant">${customer.name}</div>
        <div class="client-credit-elegant ${creditClass}">${creditText}</div>
      </div>
      <svg class="select-icon-elegant" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;
  },

  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = this.cart.find(item => item.id === productId);

    if (existingItem) {
      if (existingItem.quantity >= product.current_stock) {
        UI.showToast('Stock insuffisant', 'error');
        return;
      }
      existingItem.quantity++;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.selling_price,
        quantity: 1,
        maxStock: product.current_stock
      });
    }

    this.renderCart();
  },

  removeFromCart(index) {
    this.cart.splice(index, 1);
    this.renderCart();
  },

  updateQuantity(index, delta) {
    const item = this.cart[index];
    const newQty = item.quantity + delta;

    if (newQty <= 0) {
      this.removeFromCart(index);
      return;
    }

    if (newQty > item.maxStock) {
      UI.showToast('Stock insuffisant', 'error');
      return;
    }

    item.quantity = newQty;
    this.renderCart();
  },

  renderCart() {
    const container = document.getElementById('caisseCartItems');
    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="square-empty-cart">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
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

    container.innerHTML = this.cart.map((item, idx) => {
      const subtotal = item.price * item.quantity;
      return `
        <div class="square-cart-item">
          <div class="square-cart-item-header">
            <div class="square-cart-item-name">${item.name}</div>
            <button class="square-cart-item-remove" onclick="Caisse.removeFromCart(${idx})">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="square-cart-item-body">
            <div class="square-cart-item-controls">
              <button class="square-qty-btn" onclick="Caisse.updateQuantity(${idx}, -1)">−</button>
              <input type="number" class="square-qty-input" value="${item.quantity}" min="1" max="${item.maxStock}" onchange="Caisse.setQuantity(${idx}, this.value)" />
              <button class="square-qty-btn" onclick="Caisse.updateQuantity(${idx}, 1)">+</button>
              <span class="square-cart-item-price">${item.price.toLocaleString()} MRU</span>
            </div>
          </div>
          <div class="square-cart-item-total">${subtotal.toLocaleString()} MRU</div>
        </div>
      `;
    }).join('');

    this.updateTotals();
  },

  setQuantity(index, value) {
    const item = this.cart[index];
    const qty = parseInt(value) || 1;

    if (qty <= 0) {
      this.removeFromCart(index);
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
      this.addToCart(product.id);
      UI.showToast(`Produit ajouté : ${product.name}`, 'success');
    } else {
      UI.showToast(`Produit non trouvé avec le code-barres ${barcode}`, 'error');
    }
  },

  selectedPaymentMethod: 'cash',

  selectPayment(method) {
    this.selectedPaymentMethod = method;

    document.querySelectorAll('.square-payment-tile').forEach(btn => {
      btn.classList.remove('active');
    });

    const btn = document.querySelector(`[data-method="${method}"]`);
    if (btn) btn.classList.add('active');
  },

  updateTotals() {
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    document.getElementById('caisseSubtotal').textContent = `${subtotal.toLocaleString()} MRU`;
    document.getElementById('caisseTotal').textContent = `${subtotal.toLocaleString()} MRU`;
  },

  attachEvents() {
    // Les événements sont maintenant gérés via onclick dans le HTML
  },

  filterProducts(query) {
    const grid = document.getElementById('caisseProductsGrid');
    if (!grid) return;

    const q = query.toLowerCase();
    const filtered = this.products.filter(p =>
      p.name.toLowerCase().includes(q)
    );

    grid.innerHTML = filtered.map(p => `
      <div class="square-product-tile" onclick="Caisse.addToCart(${p.id})">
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

  async checkout() {
    // Validation 1 : Panier vide
    if (this.cart.length === 0) {
      UI.showToast('❌ Panier vide', 'error');
      return;
    }

    // Calcul du total
    const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Validation 2 : Paiement à crédit
    if (this.selectedPaymentMethod === 'credit') {
      if (!this.selectedCustomer) {
        UI.showToast('❌ Veuillez sélectionner un client pour le paiement à crédit', 'error');
        return;
      }

      const newBalance = this.selectedCustomer.credit_balance + total;
      if (newBalance > this.selectedCustomer.credit_limit) {
        UI.showToast(`❌ Limite de crédit dépassée ! Limite : ${this.selectedCustomer.credit_limit.toLocaleString()} MRU`, 'error');
        return;
      }
    }

    const paymentMap = {
      'cash': 'cash',
      'mobile': 'mobile_money',
      'credit': 'credit'
    };

    const saleData = {
      customer_id: this.selectedCustomer?.id || null,
      payment_method: paymentMap[this.selectedPaymentMethod] || 'cash',
      items: this.cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      })),
      total_amount: total
    };

    try {
      const btn = document.getElementById('caisseCheckoutBtn');
      const originalHTML = btn.innerHTML;

      btn.disabled = true;
      btn.innerHTML = '<span>Traitement...</span>';

      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        // Simuler un délai
        await new Promise(resolve => setTimeout(resolve, 800));

        // Si paiement à crédit, mettre à jour le solde du client
        if (this.selectedPaymentMethod === 'credit' && this.selectedCustomer) {
          const customer = this.customers.find(c => c.id === this.selectedCustomer.id);
          if (customer) {
            customer.credit_balance += total;
            console.log(`✅ Crédit mis à jour: ${customer.name} → ${customer.credit_balance} MRU`);
          }
        }

        UI.showToast(`✅ Vente enregistrée : ${total.toLocaleString()} MRU`, 'success');
      } else {
        // Mode API réel
        await api.post(CONFIG.ENDPOINTS.SALES, saleData);
        UI.showToast('✅ Vente enregistrée avec succès', 'success');
      }

      // Réinitialiser
      this.cart = [];
      this.selectedCustomer = null;
      this.selectedPaymentMethod = 'cash';

      this.renderCart();

      // Réinitialiser le select client
      const clientSelect = document.getElementById('caisseClientSelect') || document.getElementById('caisseClientSelectContainer');
      if (clientSelect) {
        if (clientSelect.value !== undefined) clientSelect.value = '';
        const display = clientSelect.querySelector('.elegant-select-display');
        if (display) display.textContent = 'Sélectionner un client';
      }

      // Réinitialiser les boutons de paiement
      document.querySelectorAll('.square-payment-tile').forEach(btn => {
        btn.classList.remove('active');
      });
      const cashBtn = document.querySelector('[data-method="cash"]');
      if (cashBtn) cashBtn.classList.add('active');

      btn.disabled = false;
      btn.innerHTML = originalHTML;

      // Rafraîchir les produits pour mettre à jour les stocks
      await this.loadData();
      this.renderProducts();

    } catch (error) {
      console.error('❌ Erreur checkout:', error);
      UI.showToast('❌ Erreur lors de l\'enregistrement', 'error');

      const btn = document.getElementById('caisseCheckoutBtn');
      btn.disabled = false;
      btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Encaisser</span>';
    }
  }
};
