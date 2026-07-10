// Gestion des modales de l'application

const Modals = {
  // Modale Nouvelle Vente (Caisse/POS)
  showNewSale() {
    const modalHTML = `
      <div class="modal-overlay" id="modalNewSale">
        <div class="modal-container">
          <div class="modal-header">
            <h2 class="modal-title">Nouvelle Vente</h2>
            <button class="modal-close" onclick="Modals.close('modalNewSale')">&times;</button>
          </div>
          <div class="modal-body">
            <!-- Sélection client -->
            <div class="form-group">
              <label class="form-label">Client</label>
              <select class="form-input" id="saleCustomer">
                <option value="">Client anonyme</option>
                <option value="loading">Chargement...</option>
              </select>
            </div>

            <!-- Recherche produit -->
            <div class="form-group">
              <label class="form-label">Ajouter un produit</label>
              <div style="display: flex; gap: 8px;">
                <select class="form-input" id="saleProductSelect" style="flex: 1;">
                  <option value="">Sélectionner un produit</option>
                </select>
                <button class="btn btn-primary" onclick="Modals.addProductToCart()">+</button>
              </div>
            </div>

            <!-- Panier -->
            <div class="sale-cart" id="saleCart">
              <div class="cart-empty">Aucun produit dans le panier</div>
            </div>

            <!-- Total -->
            <div class="sale-total">
              <div style="font-size: 14px; color: var(--muted);">Total</div>
              <div style="font-size: 24px; font-weight: 600;" id="saleTotal">0 MRU</div>
            </div>

            <!-- Mode de paiement -->
            <div class="form-group">
              <label class="form-label">Mode de paiement</label>
              <select class="form-input" id="salePaymentMethod">
                <option value="cash">Espèces</option>
                <option value="credit">À crédit</option>
                <option value="mobile_money">Mobile Money</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Modals.close('modalNewSale')">Annuler</button>
            <button class="btn btn-primary" onclick="Modals.submitSale()">Enregistrer la vente</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.loadCustomersForSale();
    this.loadProductsForSale();
    this.cart = [];
  },

  // Modale Nouveau Produit
  showNewProduct() {
    const modalHTML = `
      <div class="modal-overlay" id="modalNewProduct">
        <div class="modal-container">
          <div class="modal-header">
            <h2 class="modal-title">Nouveau Produit</h2>
            <button class="modal-close" onclick="Modals.close('modalNewProduct')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Nom du produit *</label>
              <input type="text" class="form-input" id="productName" placeholder="Ex: Pain complet" required />
            </div>

            <div class="form-group">
              <label class="form-label">Catégorie</label>
              <select class="form-input" id="productCategory">
                <option value="">Sélectionner une catégorie</option>
                <option value="1">Épicerie</option>
                <option value="2">Boulangerie</option>
                <option value="3">Boissons</option>
                <option value="4">Hygiène</option>
                <option value="5">Fruits & Légumes</option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Prix de vente (MRU) *</label>
                <input type="number" class="form-input" id="productPrice" placeholder="0" min="0" required />
              </div>
              <div class="form-group">
                <label class="form-label">Prix d'achat (MRU)</label>
                <input type="number" class="form-input" id="productCost" placeholder="0" min="0" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Unité</label>
                <select class="form-input" id="productUnit">
                  <option value="unit">Unité</option>
                  <option value="kg">Kilogramme</option>
                  <option value="liter">Litre</option>
                  <option value="meter">Mètre</option>
                  <option value="box">Boîte</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Stock initial</label>
                <input type="number" class="form-input" id="productStock" placeholder="0" min="0" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea class="form-input" id="productDescription" rows="3" placeholder="Description du produit..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Modals.close('modalNewProduct')">Annuler</button>
            <button class="btn btn-primary" onclick="Modals.submitProduct()">Créer le produit</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
  },

  // Modale Nouveau Client
  showNewCustomer() {
    const modalHTML = `
      <div class="modal-overlay" id="modalNewCustomer">
        <div class="modal-container">
          <div class="modal-header">
            <h2 class="modal-title">Nouveau Client</h2>
            <button class="modal-close" onclick="Modals.close('modalNewCustomer')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Nom complet *</label>
              <input type="text" class="form-input" id="customerName" placeholder="Ex: Fatou Diop" required />
            </div>

            <div class="form-group">
              <label class="form-label">Téléphone *</label>
              <input type="tel" class="form-input" id="customerPhone" placeholder="+222 XX XX XX XX" required />
            </div>

            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" class="form-input" id="customerEmail" placeholder="email@exemple.com" />
            </div>

            <div class="form-group">
              <label class="form-label">Adresse</label>
              <input type="text" class="form-input" id="customerAddress" placeholder="Adresse complète" />
            </div>

            <div class="form-group">
              <label class="form-label">Limite de crédit (MRU)</label>
              <input type="number" class="form-input" id="customerCreditLimit" placeholder="0" min="0" />
              <small style="color: var(--muted); font-size: 12px;">Montant maximum que le client peut acheter à crédit</small>
            </div>

            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea class="form-input" id="customerNotes" rows="2" placeholder="Notes sur le client..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Modals.close('modalNewCustomer')">Annuler</button>
            <button class="btn btn-primary" onclick="Modals.submitCustomer()">Créer le client</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
  },

  // Modale Ajustement Stock
  showStockAdjustment() {
    const modalHTML = `
      <div class="modal-overlay" id="modalStockAdjust">
        <div class="modal-container">
          <div class="modal-header">
            <h2 class="modal-title">Ajuster le Stock</h2>
            <button class="modal-close" onclick="Modals.close('modalStockAdjust')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Produit *</label>
              <select class="form-input" id="adjustProductSelect">
                <option value="">Sélectionner un produit</option>
                <option value="loading">Chargement...</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Type de mouvement *</label>
              <select class="form-input" id="adjustMovementType">
                <option value="purchase">Achat (entrée)</option>
                <option value="adjustment">Ajustement inventaire</option>
                <option value="return">Retour client</option>
                <option value="loss">Perte/Casse</option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Quantité *</label>
                <input type="number" class="form-input" id="adjustQuantity" placeholder="0" min="1" required />
              </div>
              <div class="form-group">
                <label class="form-label">Prix unitaire (MRU)</label>
                <input type="number" class="form-input" id="adjustUnitCost" placeholder="0" min="0" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Raison</label>
              <textarea class="form-input" id="adjustReason" rows="2" placeholder="Pourquoi cet ajustement ?"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Modals.close('modalStockAdjust')">Annuler</button>
            <button class="btn btn-primary" onclick="Modals.submitStockAdjustment()">Enregistrer</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.loadProductsForAdjustment();
  },

  // Fermer une modale
  close(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.remove();
    }
  },

  // Charger les clients pour la vente
  async loadCustomersForSale() {
    try {
      const customers = await API.get('/customers');
      const select = document.getElementById('saleCustomer');

      if (customers && customers.length > 0) {
        select.innerHTML = '<option value="">Client anonyme</option>';
        customers.forEach(customer => {
          const option = document.createElement('option');
          option.value = customer.id;
          option.textContent = `${customer.name} - ${customer.phone || 'Pas de tel.'}`;
          select.appendChild(option);
        });
      }
    } catch (error) {
      console.error('Erreur chargement clients:', error);
    }
  },

  // Charger les produits pour la vente
  async loadProductsForSale() {
    try {
      const products = await API.get('/products');
      const select = document.getElementById('saleProductSelect');

      if (products && products.length > 0) {
        select.innerHTML = '<option value="">Sélectionner un produit</option>';
        products.forEach(product => {
          const option = document.createElement('option');
          option.value = product.id;
          option.textContent = `${product.name} - ${product.selling_price} MRU`;
          option.dataset.price = product.selling_price;
          option.dataset.stock = product.current_stock || 0;
          select.appendChild(option);
        });
      }
    } catch (error) {
      console.error('Erreur chargement produits:', error);
    }
  },

  // Charger les produits pour ajustement
  async loadProductsForAdjustment() {
    try {
      const products = await API.get('/products');
      const select = document.getElementById('adjustProductSelect');

      if (products && products.length > 0) {
        select.innerHTML = '<option value="">Sélectionner un produit</option>';
        products.forEach(product => {
          const option = document.createElement('option');
          option.value = product.id;
          option.textContent = `${product.name} (Stock actuel: ${product.current_stock || 0})`;
          select.appendChild(option);
        });
      }
    } catch (error) {
      console.error('Erreur chargement produits:', error);
    }
  },

  // Ajouter un produit au panier
  addProductToCart() {
    const select = document.getElementById('saleProductSelect');
    const selectedOption = select.options[select.selectedIndex];

    if (!selectedOption || !selectedOption.value) {
      UI.showToast('Veuillez sélectionner un produit', 'error');
      return;
    }

    const productId = selectedOption.value;
    const productName = selectedOption.textContent.split(' - ')[0];
    const price = parseFloat(selectedOption.dataset.price);
    const stock = parseInt(selectedOption.dataset.stock);

    // Vérifier si déjà dans le panier
    const existingItem = this.cart.find(item => item.id === productId);
    if (existingItem) {
      if (existingItem.quantity >= stock) {
        UI.showToast('Stock insuffisant', 'error');
        return;
      }
      existingItem.quantity++;
    } else {
      this.cart.push({
        id: productId,
        name: productName,
        price: price,
        quantity: 1,
        maxStock: stock
      });
    }

    this.renderCart();
    select.selectedIndex = 0;
  },

  // Afficher le panier
  renderCart() {
    const cartContainer = document.getElementById('saleCart');

    if (this.cart.length === 0) {
      cartContainer.innerHTML = '<div class="cart-empty">Aucun produit dans le panier</div>';
      document.getElementById('saleTotal').textContent = '0 MRU';
      return;
    }

    let html = '';
    let total = 0;

    this.cart.forEach((item, index) => {
      const subtotal = item.price * item.quantity;
      total += subtotal;

      html += `
        <div class="cart-item">
          <div style="flex: 1;">
            <div style="font-weight: 500;">${item.name}</div>
            <div style="font-size: 12px; color: var(--muted);">${item.price} MRU × ${item.quantity}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button class="btn-icon" onclick="Modals.updateCartQuantity(${index}, -1)">−</button>
            <span style="min-width: 30px; text-align: center;">${item.quantity}</span>
            <button class="btn-icon" onclick="Modals.updateCartQuantity(${index}, 1)">+</button>
            <button class="btn-icon" style="color: var(--danger);" onclick="Modals.removeFromCart(${index})">×</button>
          </div>
          <div style="font-weight: 600; min-width: 80px; text-align: right;">${subtotal.toLocaleString()} MRU</div>
        </div>
      `;
    });

    cartContainer.innerHTML = html;
    document.getElementById('saleTotal').textContent = `${total.toLocaleString()} MRU`;
  },

  // Mettre à jour quantité dans le panier
  updateCartQuantity(index, delta) {
    const item = this.cart[index];
    const newQuantity = item.quantity + delta;

    if (newQuantity <= 0) {
      this.removeFromCart(index);
      return;
    }

    if (newQuantity > item.maxStock) {
      UI.showToast('Stock insuffisant', 'error');
      return;
    }

    item.quantity = newQuantity;
    this.renderCart();
  },

  // Retirer du panier
  removeFromCart(index) {
    this.cart.splice(index, 1);
    this.renderCart();
  },

  // Soumettre la vente
  async submitSale() {
    if (this.cart.length === 0) {
      UI.showToast('Ajoutez au moins un produit', 'error');
      return;
    }

    const customerId = document.getElementById('saleCustomer').value || null;
    const paymentMethod = document.getElementById('salePaymentMethod').value;

    const saleData = {
      customer_id: customerId,
      payment_method: paymentMethod,
      items: this.cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      }))
    };

    try {
      UI.showToast('Enregistrement de la vente...');
      await API.post('/sales', saleData);
      UI.showToast('Vente enregistrée avec succès', 'success');
      this.close('modalNewSale');

      // Rafraîchir le dashboard
      if (typeof Dashboard !== 'undefined') {
        Dashboard.init();
      }
    } catch (error) {
      console.error('Erreur création vente:', error);
      UI.showToast('Erreur lors de l\'enregistrement', 'error');
    }
  },

  // Soumettre le nouveau produit
  async submitProduct() {
    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const category = document.getElementById('productCategory').value;
    const cost = parseFloat(document.getElementById('productCost').value) || null;
    const unit = document.getElementById('productUnit').value;
    const stock = parseInt(document.getElementById('productStock').value) || 0;
    const description = document.getElementById('productDescription').value.trim();

    if (!name || !price) {
      UI.showToast('Veuillez remplir les champs obligatoires', 'error');
      return;
    }

    const productData = {
      name,
      selling_price: price,
      unit_cost: cost,
      unit,
      description,
      category_id: category || null
    };

    try {
      UI.showToast('Création du produit...');
      const product = await API.post('/products', productData);

      // Si stock initial, créer un mouvement
      if (stock > 0 && product.id) {
        await API.post('/inventory/movements', {
          product_id: product.id,
          type: 'purchase',
          quantity: stock,
          unit_cost: cost || price,
          reason: 'Stock initial'
        });
      }

      UI.showToast('Produit créé avec succès', 'success');
      this.close('modalNewProduct');

      // Rafraîchir la liste des produits
      if (typeof Products !== 'undefined') {
        Products.init();
      }
    } catch (error) {
      console.error('Erreur création produit:', error);
      UI.showToast('Erreur lors de la création', 'error');
    }
  },

  // Soumettre le nouveau client
  async submitCustomer() {
    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const address = document.getElementById('customerAddress').value.trim();
    const creditLimit = parseFloat(document.getElementById('customerCreditLimit').value) || 0;
    const notes = document.getElementById('customerNotes').value.trim();

    if (!name || !phone) {
      UI.showToast('Nom et téléphone obligatoires', 'error');
      return;
    }

    const customerData = {
      name,
      phone,
      email: email || null,
      address: address || null,
      credit_limit: creditLimit,
      notes: notes || null
    };

    try {
      UI.showToast('Création du client...');
      await API.post('/customers', customerData);
      UI.showToast('Client créé avec succès', 'success');
      this.close('modalNewCustomer');

      // Rafraîchir la liste des clients
      if (typeof Customers !== 'undefined') {
        Customers.init();
      }
    } catch (error) {
      console.error('Erreur création client:', error);
      UI.showToast('Erreur lors de la création', 'error');
    }
  },

  // Soumettre l'ajustement de stock
  async submitStockAdjustment() {
    const productId = document.getElementById('adjustProductSelect').value;
    const type = document.getElementById('adjustMovementType').value;
    const quantity = parseInt(document.getElementById('adjustQuantity').value);
    const unitCost = parseFloat(document.getElementById('adjustUnitCost').value) || null;
    const reason = document.getElementById('adjustReason').value.trim();

    if (!productId || !quantity) {
      UI.showToast('Veuillez remplir les champs obligatoires', 'error');
      return;
    }

    const adjustmentData = {
      product_id: productId,
      type,
      quantity,
      unit_cost: unitCost,
      reason: reason || null
    };

    try {
      UI.showToast('Enregistrement du mouvement...');
      await API.post('/inventory/movements', adjustmentData);
      UI.showToast('Stock ajusté avec succès', 'success');
      this.close('modalStockAdjust');

      // Rafraîchir l'inventaire
      if (typeof Inventory !== 'undefined') {
        Inventory.init();
      }
    } catch (error) {
      console.error('Erreur ajustement stock:', error);
      UI.showToast('Erreur lors de l\'ajustement', 'error');
    }
  },

  // Initialiser
  cart: []
};
