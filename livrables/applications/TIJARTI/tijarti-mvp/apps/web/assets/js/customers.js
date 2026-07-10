// Module Clients
const Customers = {
  currentSearch: '',

  async loadCustomers(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        let customers = MOCK_DATA.customers;

        // Filtrer par recherche
        if (searchQuery) {
          customers = customers.filter(c =>
            c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.phone.includes(searchQuery)
          );
        }

        this.renderCustomers(customers);
        return;
      }

      // Mode API réel
      let response;

      if (searchQuery) {
        response = await api.get(`${CONFIG.ENDPOINTS.CUSTOMERS}/search`, {
          q: searchQuery
        });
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

    container.innerHTML = customers.map(customer => {
      const creditBalance = customer.credit_balance || 0;
      const creditLimit = customer.credit_limit || 0;

      // Déterminer le badge
      let badgeClass = 'ok';
      if (creditBalance > 0) {
        const ratio = creditLimit > 0 ? (creditBalance / creditLimit) : 1;
        if (ratio > 0.8) {
          badgeClass = 'critical';
        } else if (ratio > 0.5) {
          badgeClass = 'warning';
        }
      }

      return `
        <div class="customer-row" data-customer-id="${customer.id}">
          <div class="customer-info">
            <div class="customer-name">${customer.full_name}</div>
            <div class="customer-phone">${customer.phone || 'Pas de téléphone'}</div>
          </div>
          <div class="credit-badge ${badgeClass}">
            ${UI.formatAmount(creditBalance)} MRU
          </div>
        </div>
      `;
    }).join('');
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

  showAddForm(autoFocus = false) {
    // Créer un formulaire sophistiqué pour ajouter un client
    // autoFocus = true focus automatiquement sur le premier champ
    const formHTML = `
      <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h3 style="margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Nouveau Client</h3>

        <div style="display: grid; gap: 16px;">
          <div>
            <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Nom complet *</label>
            <input type="text" id="newCustomerName" placeholder="Ex: Fatou Diop"
              style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" required />
          </div>

          <div>
            <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Téléphone</label>
            <input type="tel" id="newCustomerPhone" placeholder="+222 XX XX XX XX"
              style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
          </div>

          <div>
            <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: #374151;">Limite de crédit (MRU)</label>
            <input type="number" id="newCustomerCreditLimit" placeholder="0" min="0"
              style="width: 100%; padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;" />
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px;">
            <button onclick="Customers.hideAddForm()"
              style="flex: 1; padding: 12px; background: #f3f4f6; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;">
              Annuler
            </button>
            <button onclick="Customers.submitNewCustomer()"
              style="flex: 1; padding: 12px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;">
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    `;

    const container = document.querySelector('[data-od-id="screen-clients"]');
    if (container) {
      // Insérer le formulaire au début
      const existingForm = container.querySelector('#customerAddForm');
      if (existingForm) {
        existingForm.remove();
      }

      const div = document.createElement('div');
      div.id = 'customerAddForm';
      div.innerHTML = formHTML;
      container.insertBefore(div, container.firstChild);

      // Focus sur le premier champ (toujours, ou seulement si autoFocus)
      if (autoFocus) {
        setTimeout(() => {
          const nameInput = document.getElementById('newCustomerName');
          if (nameInput) {
            nameInput.focus();
            nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 200);
      }
    }
  },

  hideAddForm() {
    const form = document.getElementById('customerAddForm');
    if (form) {
      form.remove();
    }
  },

  async submitNewCustomer() {
    const name = document.getElementById('newCustomerName')?.value.trim();
    const phone = document.getElementById('newCustomerPhone')?.value.trim();
    const creditLimit = parseInt(document.getElementById('newCustomerCreditLimit')?.value) || 0;

    if (!name) {
      UI.showToast('Le nom est obligatoire', 'error');
      return;
    }

    try {
      UI.showLoader();

      const response = await api.post(CONFIG.ENDPOINTS.CUSTOMERS, {
        name: name,
        phone: phone,
        credit_limit: creditLimit
      });

      if (response.success) {
        UI.showToast('Client ajouté avec succès', 'success');
        this.hideAddForm();
        await this.loadCustomers();
      }
    } catch (error) {
      console.error('Erreur ajout client:', error);
      UI.showToast('Erreur lors de l\'ajout du client', 'error');
    } finally {
      UI.hideLoader();
    }
  },

  async init() {
    await this.loadCustomers();
    this.setupSearch();
  }
};
