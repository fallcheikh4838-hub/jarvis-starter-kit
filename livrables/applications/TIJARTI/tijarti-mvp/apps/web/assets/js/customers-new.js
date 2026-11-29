// Module Clients - Version simplifiée
const Customers = {
  currentSearch: '',

  async init() {
    await this.loadCustomers();
    this.setupSearch();
  },

  async loadCustomers(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        let customers = MOCK_DATA.customers;

        // Filtrer par recherche
        if (searchQuery) {
          customers = customers.filter(c =>
            (c.full_name || c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.phone && c.phone.includes(searchQuery))
          );
        }

        this.renderCustomers(customers);
        return;
      }

      // Mode API réel
      let response;
      if (searchQuery) {
        response = await api.get(`${CONFIG.ENDPOINTS.CUSTOMERS}/search`, { q: searchQuery });
      } else {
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

  getRankClass(rank) {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-other';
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

    // Trier par crédit décroissant (les clients qui doivent le plus en premier)
    const sortedCustomers = [...customers].sort((a, b) => (b.credit_balance || 0) - (a.credit_balance || 0));

    // Calculer le total des crédits
    const totalCredit = sortedCustomers.reduce((sum, c) => sum + (c.credit_balance || 0), 0);
    const maxCredit = sortedCustomers[0]?.credit_balance || 1;

    let html = `
      <div class="activity-container">
        <div class="activity-header">
          <div class="activity-header-cell">Rang</div>
          <div class="activity-header-cell">Client</div>
          <div class="activity-header-cell">Contact</div>
          <div class="activity-header-cell">Crédit</div>
        </div>
    `;

    html += sortedCustomers.map((customer, index) => {
      const rank = index + 1;
      const rankClass = this.getRankClass(rank);
      const creditBalance = customer.credit_balance || 0;
      const creditPercent = totalCredit > 0 ? Math.round((creditBalance / totalCredit) * 100) : 0;
      const progressWidth = Math.round((creditBalance / maxCredit) * 100);
      const hasDebt = creditBalance > 0;

      return `
        <div class="activity-item" onclick="Customers.showDetails(${customer.id})">
          <div class="activity-rank">
            <div class="rank-badge ${rankClass}">#${rank}</div>
            ${hasDebt ? '<div class="status-dot" style="background: #ef4444;"></div>' : ''}
          </div>

          <div class="activity-details" style="grid-column: span 1;">
            <div class="activity-client">${UI.escapeHtml(customer.full_name || customer.name || '')}</div>
            <div class="activity-products">${customer.email || 'Pas d\'email'}</div>
          </div>

          <div class="activity-items">
            <svg class="activity-items-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
            </svg>
            <div class="activity-items-count">${customer.phone || 'N/A'}</div>
          </div>

          <div class="activity-amount-wrapper">
            <div class="activity-amount-row">
              <div>
                <span class="activity-amount">${UI.formatAmount(creditBalance)}</span><span class="activity-amount-currency">MRU</span>
              </div>
              <div class="activity-trend ${hasDebt ? 'trend-down' : ''}">
                <div class="activity-trend-icon">${hasDebt ? '↗' : '✓'}</div>
                <div class="activity-trend-value">${creditPercent}%</div>
              </div>
            </div>
            <div class="activity-progress">
              <div class="activity-progress-fill" style="width: ${progressWidth}%; background: ${hasDebt ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)' : 'linear-gradient(90deg, #10b981 0%, #059669 100%)'}"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    html += '</div>';
    container.innerHTML = html;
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

  showAddForm() {
    const modalContent = `
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-title">Nouveau Client</div>
          <button class="modal-close" onclick="UI.closeModal()">&times;</button>
        </div>
        <form id="addCustomerForm" class="modal-body" onsubmit="Customers.submitForm(event)">
          <div class="form-field">
            <label class="form-label">Nom complet <span class="form-required">*</span></label>
            <input type="text" name="full_name" class="form-input" placeholder="Ex: Fatou Diop" required>
          </div>

          <div class="form-field">
            <label class="form-label">Téléphone <span class="form-required">*</span></label>
            <input type="tel" name="phone" class="form-input" placeholder="+222 XX XX XX XX" required>
          </div>

          <div class="form-field">
            <label class="form-label">Limite de crédit (optionnel)</label>
            <div class="input-currency">
              <span class="currency-symbol">MRU</span>
              <input type="number" name="credit_limit" class="form-input" placeholder="0" min="0" step="100">
            </div>
            <div class="field-hint">Montant maximum que le client peut acheter à crédit</div>
          </div>

          <div class="form-field">
            <label class="form-label">Adresse (optionnel)</label>
            <input type="text" name="address" class="form-input" placeholder="Quartier, ville">
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Annuler</button>
          <button type="submit" form="addCustomerForm" class="btn btn-primary">Créer le client</button>
        </div>
      </div>
    `;

    UI.showModal(modalContent);
  },

  async submitForm(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const customerData = {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      credit_limit: parseInt(formData.get('credit_limit')) || 0,
      address: formData.get('address') || null,
      credit_balance: 0
    };

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const newCustomer = {
          ...customerData,
          id: MOCK_DATA.customers.length + 1
        };

        MOCK_DATA.customers.push(newCustomer);
        UI.showToast('Client ajouté avec succès', 'success');
        UI.closeModal();
        this.loadCustomers();
        return;
      }

      // Mode API réel
      const response = await api.post(CONFIG.ENDPOINTS.CUSTOMERS, customerData);

      if (response.success) {
        UI.showToast('Client ajouté avec succès', 'success');
        UI.closeModal();
        this.loadCustomers();
      } else {
        UI.showToast(response.error || 'Erreur lors de l\'ajout', 'error');
      }
    } catch (error) {
      console.error('Erreur ajout client:', error);
      UI.showToast('Erreur lors de l\'ajout du client', 'error');
    }
  }
};
