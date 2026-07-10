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
    // Formulaire Client Option 2 - Visuel avec badges et jauge
    const formHTML = `
      <div style="background: white; border-radius: 16px; padding: 30px; margin-bottom: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.15);">
        <h3 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 700; color: #111827;">Nouveau Client</h3>

        <div style="display: grid; gap: 20px;">
          <div>
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">
              Nom complet <span style="color: #ef4444;">*</span>
            </label>
            <input type="text" id="newCustomerName" placeholder="Ex: Fatou Diop"
              style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
              onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
              onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">
                Téléphone <span style="color: #ef4444;">*</span>
              </label>
              <input type="tel" id="newCustomerPhone" placeholder="+222 XX XX XX XX"
                style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
            </div>

            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Type de client</label>
              <select id="newCustomerType"
                style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
                <option value="particulier">Particulier</option>
                <option value="professionnel">Professionnel</option>
                <option value="revendeur">Revendeur</option>
              </select>
            </div>
          </div>

          <!-- Section Crédit -->
          <div style="border-top: 2px solid #e5e7eb; margin: 24px 0; padding-top: 24px;">
            <h4 style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 16px;">💳 Gestion du crédit</h4>

            <div style="display: flex; align-items: center; gap: 10px; padding: 14px; background: #f9fafb; border-radius: 10px; cursor: pointer; transition: all 0.2s; margin-bottom: 20px;"
              onclick="Customers.toggleCreditSection()" id="allowCreditCheckbox"
              onmouseover="this.style.background='#f3f4f6'" onmouseout="this.style.background='#f9fafb'">
              <input type="checkbox" id="allowCredit" style="width: 20px; height: 20px; cursor: pointer;" onclick="event.stopPropagation(); Customers.toggleCreditSection()">
              <label for="allowCredit" style="font-size: 14px; font-weight: 500; color: #374151; cursor: pointer; flex: 1;">Autoriser ce client à acheter à crédit</label>
            </div>

            <div id="creditSection" style="display: none;">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                <div>
                  <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Limite de crédit (MRU)</label>
                  <input type="number" id="newCustomerCreditLimit" placeholder="0" min="0" value="0" oninput="Customers.updateCreditGauge()"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                    onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                    onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
                </div>

                <div>
                  <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Délai de paiement</label>
                  <select id="newCustomerPaymentTerms"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                    onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                    onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
                    <option value="7">7 jours</option>
                    <option value="15">15 jours</option>
                    <option value="30" selected>30 jours</option>
                    <option value="45">45 jours</option>
                    <option value="60">60 jours</option>
                  </select>
                </div>
              </div>

              <!-- Jauge visuelle de crédit (pour nouveau client, toujours à 0) -->
              <div style="margin: 20px 0;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-size: 13px; font-weight: 600; color: #374151;">Utilisation du crédit</span>
                  <span style="font-size: 13px; font-weight: 600; color: #10b981;" id="creditPercentage">0% utilisé</span>
                </div>
                <div style="width: 100%; height: 12px; background: #e5e7eb; border-radius: 10px; overflow: hidden;">
                  <div id="creditGaugeFill" style="width: 0%; height: 100%; background: linear-gradient(90deg, #10b981, #059669); border-radius: 10px; transition: width 0.3s;"></div>
                </div>
                <div style="margin-top: 8px; font-size: 12px; color: #6b7280;" id="creditInfo">
                  0 MRU utilisés sur <span id="creditLimitDisplay">0</span> MRU autorisés
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div>
                  <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Seuil d'alerte (%)</label>
                  <input type="number" id="newCustomerAlertThreshold" placeholder="80" value="80" min="1" max="100"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; transition: all 0.2s;"
                    onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
                    onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'" />
                </div>
              </div>

              <div style="background: #dbeafe; border-left: 4px solid #3b82f6; padding: 14px 16px; border-radius: 8px; margin-top: 16px;">
                <p style="font-size: 13px; color: #1e40af; line-height: 1.5; margin: 0;">
                  <strong>🔔 Alertes automatiques :</strong> Vous serez notifié lorsque le client atteint le seuil d'alerte de sa limite de crédit, et lorsqu'une échéance de paiement approche.
                </p>
              </div>
            </div>
          </div>

          <!-- Notes internes -->
          <div>
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151;">Notes internes</label>
            <textarea id="newCustomerNotes" placeholder="Informations complémentaires, remarques..." rows="3"
              style="width: 100%; padding: 14px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; font-family: 'Inter', sans-serif; resize: vertical; min-height: 80px; transition: all 0.2s;"
              onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'"
              onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'"></textarea>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px;">
            <button onclick="Customers.hideAddForm()" type="button"
              style="flex: 1; padding: 14px; background: #f3f4f6; color: #374151; border: none; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s;"
              onmouseover="this.style.background='#e5e7eb'" onmouseout="this.style.background='#f3f4f6'">
              Annuler
            </button>
            <button onclick="Customers.submitNewCustomer()" type="button"
              style="flex: 1; padding: 14px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4); transition: all 0.2s;"
              onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(59, 130, 246, 0.5)'"
              onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(59, 130, 246, 0.4)'">
              Créer le client
            </button>
          </div>
        </div>
      </div>
    `;

    const container = document.querySelector('[data-od-id="screen-clients"]');
    if (container) {
      const existingForm = container.querySelector('#customerAddForm');
      if (existingForm) {
        existingForm.remove();
      }

      const div = document.createElement('div');
      div.id = 'customerAddForm';
      div.innerHTML = formHTML;
      container.insertBefore(div, container.firstChild);

      // Focus sur le premier champ
      setTimeout(() => {
        const nameInput = document.getElementById('newCustomerName');
        if (nameInput) {
          nameInput.focus();
          nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 200);
    }
  },

  toggleCreditSection() {
    const checkbox = document.getElementById('allowCredit');
    const section = document.getElementById('creditSection');

    if (!checkbox || !section) return;

    // Toggle checkbox
    checkbox.checked = !checkbox.checked;

    // Toggle section
    section.style.display = checkbox.checked ? 'block' : 'none';
  },

  updateCreditGauge() {
    const creditLimit = parseFloat(document.getElementById('newCustomerCreditLimit')?.value) || 0;
    const creditLimitDisplay = document.getElementById('creditLimitDisplay');
    const creditInfo = document.getElementById('creditInfo');

    if (creditLimitDisplay) {
      creditLimitDisplay.textContent = creditLimit.toLocaleString();
    }

    if (creditInfo) {
      creditInfo.innerHTML = `0 MRU utilisés sur <span id="creditLimitDisplay">${creditLimit.toLocaleString()}</span> MRU autorisés`;
    }

    // Pour un nouveau client, la jauge reste toujours à 0%
    // Cette fonction sera plus utile quand on affichera un client existant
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
