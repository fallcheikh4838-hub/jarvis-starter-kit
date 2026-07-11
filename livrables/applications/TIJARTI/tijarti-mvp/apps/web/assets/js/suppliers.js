// Module Fournisseurs
const Suppliers = {
  currentSearch: '',

  async loadSuppliers(searchQuery = '') {
    this.currentSearch = searchQuery;

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        let suppliers = MOCK_DATA.suppliers || [];

        // Filtrer par recherche
        if (searchQuery) {
          suppliers = suppliers.filter(s =>
            s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.phone.includes(searchQuery)
          );
        }

        this.renderSuppliers(suppliers);
        return;
      }

      // Mode API réel
      let response;

      if (searchQuery) {
        response = await api.get(`${CONFIG.ENDPOINTS.SUPPLIERS}/search`, {
          q: searchQuery
        });
      } else {
        response = await api.get(CONFIG.ENDPOINTS.SUPPLIERS, {
          limit: CONFIG.PAGINATION.DEFAULT_PAGE_SIZE
        });
      }

      if (response.success) {
        this.renderSuppliers(response.data);
      }

    } catch (error) {
      console.error('Erreur chargement fournisseurs:', error);
      UI.showToast('Erreur lors du chargement des fournisseurs', 'error');
    }
  },

  getRankClass(rank) {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-other';
  },

  renderSuppliers(suppliers) {
    const container = document.getElementById('suppliersList');
    if (!container) return;

    if (suppliers.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🏪</div>
          <p>Aucun fournisseur trouvé</p>
          ${this.currentSearch ? '<button class="btn btn-secondary" onclick="Suppliers.clearSearch()">Effacer la recherche</button>' : ''}
        </div>
      `;
      return;
    }

    // Trier par dette décroissante (les fournisseurs à qui on doit le plus en premier)
    const sortedSuppliers = [...suppliers].sort((a, b) => (b.balance_due || 0) - (a.balance_due || 0));

    // Calculer le total des dettes
    const totalDebt = sortedSuppliers.reduce((sum, s) => sum + (s.balance_due || 0), 0);
    const maxDebt = sortedSuppliers[0]?.balance_due || 1;

    let html = `
      <div class="activity-container">
        <div class="activity-header">
          <div class="activity-header-cell">Rang</div>
          <div class="activity-header-cell">Fournisseur</div>
          <div class="activity-header-cell">Contact</div>
          <div class="activity-header-cell">Dette</div>
        </div>
    `;

    html += sortedSuppliers.map((supplier, index) => {
      const rank = index + 1;
      const rankClass = this.getRankClass(rank);
      const balanceDue = supplier.balance_due || 0;
      const debtPercent = totalDebt > 0 ? Math.round((balanceDue / totalDebt) * 100) : 0;
      const progressWidth = Math.round((balanceDue / maxDebt) * 100);
      const hasDebt = balanceDue > 0;

      return `
        <div class="activity-item" onclick="Suppliers.showDetails(${supplier.id})">
          <div class="activity-rank">
            <div class="rank-badge ${rankClass}">#${rank}</div>
            ${hasDebt ? '<div class="status-dot" style="background: #f59e0b;"></div>' : ''}
          </div>

          <div class="activity-details" style="grid-column: span 1;">
            <div class="activity-client">${UI.escapeHtml(supplier.full_name)}</div>
            <div class="activity-products">${supplier.email || 'Pas d\'email'}</div>
          </div>

          <div class="activity-items">
            <svg class="activity-items-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
            </svg>
            <div class="activity-items-count">${supplier.phone || 'N/A'}</div>
          </div>

          <div class="activity-amount-wrapper">
            <div class="activity-amount-row">
              <div>
                <span class="activity-amount">${UI.formatAmount(balanceDue)}</span><span class="activity-amount-currency">MRU</span>
              </div>
              <div class="activity-trend ${hasDebt ? 'trend-down' : ''}">
                <div class="activity-trend-icon">${hasDebt ? '↗' : '✓'}</div>
                <div class="activity-trend-value">${debtPercent}%</div>
              </div>
            </div>
            <div class="activity-progress">
              <div class="activity-progress-fill" style="width: ${progressWidth}%; background: ${hasDebt ? 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)' : 'linear-gradient(90deg, #10b981 0%, #059669 100%)'}"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    html += '</div>';
    container.innerHTML = html;
  },

  showAddForm() {
    const modalContent = `
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-title">Nouveau Fournisseur</div>
          <button class="modal-close" onclick="UI.closeModal()">&times;</button>
        </div>
        <form id="addSupplierForm" class="modal-body" onsubmit="Suppliers.submitForm(event)">
          <div class="form-field">
            <label class="form-label">Nom / Raison sociale <span class="form-required">*</span></label>
            <input type="text" name="full_name" class="form-input" placeholder="Ex: SMAG Distribution" required>
          </div>

          <div class="form-field">
            <label class="form-label">Téléphone <span class="form-required">*</span></label>
            <input type="tel" name="phone" class="form-input" placeholder="+222 XX XX XX XX" required>
          </div>

          <div class="form-field">
            <label class="form-label">Type de fournisseur <span class="form-required">*</span></label>
            <select name="supplier_type" class="form-input" required>
              <option value="">Sélectionner un type</option>
              <option value="Entreprise">Entreprise</option>
              <option value="Boutique/Commerce">Boutique / Commerce</option>
              <option value="Banque/Institution">Banque / Institution financière</option>
              <option value="Particulier">Particulier</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div class="form-field">
            <label class="form-label">Adresse (optionnel)</label>
            <input type="text" name="address" class="form-input" placeholder="Quartier, ville">
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Annuler</button>
          <button type="submit" form="addSupplierForm" class="btn btn-primary">Créer le fournisseur</button>
        </div>
      </div>
    `;

    UI.showModal(modalContent);
  },

  async submitForm(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const supplierData = {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      supplier_type: formData.get('supplier_type'),
      address: formData.get('address') || null,
      balance_due: 0
    };

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        if (!MOCK_DATA.suppliers) {
          MOCK_DATA.suppliers = [];
        }

        const newSupplier = {
          ...supplierData,
          id: MOCK_DATA.suppliers.length + 1,
          created_at: new Date().toISOString()
        };

        MOCK_DATA.suppliers.push(newSupplier);
        UI.showToast('Fournisseur ajouté avec succès', 'success');
        UI.closeModal();
        this.loadSuppliers();
        return;
      }

      // Mode API réel
      const response = await api.post(CONFIG.ENDPOINTS.SUPPLIERS, supplierData);

      if (response.success) {
        UI.showToast('Fournisseur ajouté avec succès', 'success');
        UI.closeModal();
        this.loadSuppliers();
      } else {
        UI.showToast(response.error || 'Erreur lors de l\'ajout', 'error');
      }

    } catch (error) {
      console.error('Erreur ajout fournisseur:', error);
      UI.showToast('Erreur lors de l\'ajout du fournisseur', 'error');
    }
  },

  showDetails(supplierId) {
    // Mode mock
    if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
      const supplier = MOCK_DATA.suppliers?.find(s => s.id === supplierId);
      if (!supplier) return;

      const html = `
        <div class="modal-content">
          <div class="modal-header">
            <h2>${UI.escapeHtml(supplier.full_name)}</h2>
            <button class="modal-close" onclick="UI.closeModal()">&times;</button>
          </div>
          <div class="modal-body">
            <div class="detail-section">
              <div class="detail-label">Téléphone</div>
              <div class="detail-value">${UI.escapeHtml(supplier.phone)}</div>
            </div>

            ${supplier.email ? `
              <div class="detail-section">
                <div class="detail-label">Email</div>
                <div class="detail-value">${UI.escapeHtml(supplier.email)}</div>
              </div>
            ` : ''}

            ${supplier.address ? `
              <div class="detail-section">
                <div class="detail-label">Adresse</div>
                <div class="detail-value">${UI.escapeHtml(supplier.address)}</div>
              </div>
            ` : ''}

            <div class="detail-section">
              <div class="detail-label">Dette en cours</div>
              <div class="detail-value" style="font-size: 1.5rem; font-weight: 700; color: ${supplier.balance_due > 0 ? 'var(--warning)' : 'var(--success)'};">
                ${UI.formatAmount(supplier.balance_due)}
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal()">Fermer</button>
            <button class="btn btn-primary" onclick="Suppliers.showEditForm(${supplierId})" class="btn btn-primary">Modifier</button>
          </div>
        </div>
      `;

      UI.showModal(html);
      return;
    }

    // Mode API réel (à implémenter)
  },

  showEditForm(supplierId) {
    // Mode mock
    if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
      const supplier = MOCK_DATA.suppliers?.find(s => s.id === supplierId);
      if (!supplier) return;

      const html = `
        <div class="modal-content">
          <div class="modal-header">
            <h2>Modifier fournisseur</h2>
            <button class="modal-close" onclick="UI.closeModal()">&times;</button>
          </div>
          <form id="editSupplierForm" class="modal-body">
            <input type="hidden" name="id" value="${supplier.id}">

            <div class="form-group">
              <label for="editSupplierName">Nom complet / Raison sociale *</label>
              <input type="text" id="editSupplierName" name="full_name" class="input-field" required value="${UI.escapeHtml(supplier.full_name)}">
            </div>

            <div class="form-group">
              <label for="editSupplierPhone">Téléphone *</label>
              <input type="tel" id="editSupplierPhone" name="phone" class="input-field" required value="${UI.escapeHtml(supplier.phone)}">
            </div>

            <div class="form-group">
              <label for="editSupplierEmail">Email</label>
              <input type="email" id="editSupplierEmail" name="email" class="input-field" value="${supplier.email || ''}">
            </div>

            <div class="form-group">
              <label for="editSupplierAddress">Adresse</label>
              <textarea id="editSupplierAddress" name="address" class="input-field" rows="2">${supplier.address || ''}</textarea>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-danger" onclick="Suppliers.confirmDelete(${supplierId})">Supprimer</button>
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Annuler</button>
              <button type="submit" class="btn btn-primary" class="btn btn-primary">Enregistrer</button>
            </div>
          </form>
        </div>
      `;

      UI.showModal(html);

      document.getElementById('editSupplierForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.updateSupplier(supplierId, new FormData(e.target));
      });
      return;
    }

    // Mode API réel (à implémenter)
  },

  async updateSupplier(supplierId, formData) {
    const supplierData = {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      email: formData.get('email') || null,
      address: formData.get('address') || null
    };

    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const supplier = MOCK_DATA.suppliers?.find(s => s.id === supplierId);
        if (supplier) {
          Object.assign(supplier, supplierData);
          UI.showToast('Fournisseur modifié avec succès', 'success');
          UI.closeModal();
          this.loadSuppliers();
        }
        return;
      }

      // Mode API réel
      const response = await api.put(`${CONFIG.ENDPOINTS.SUPPLIERS}/${supplierId}`, supplierData);

      if (response.success) {
        UI.showToast('Fournisseur modifié avec succès', 'success');
        UI.closeModal();
        this.loadSuppliers();
      } else {
        UI.showToast(response.error || 'Erreur lors de la modification', 'error');
      }

    } catch (error) {
      console.error('Erreur modification fournisseur:', error);
      UI.showToast('Erreur lors de la modification', 'error');
    }
  },

  confirmDelete(supplierId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
      this.deleteSupplier(supplierId);
    }
  },

  async deleteSupplier(supplierId) {
    try {
      // Mode mock
      if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
        const index = MOCK_DATA.suppliers?.findIndex(s => s.id === supplierId);
        if (index !== -1) {
          MOCK_DATA.suppliers.splice(index, 1);
          UI.showToast('Fournisseur supprimé', 'success');
          UI.closeModal();
          this.loadSuppliers();
        }
        return;
      }

      // Mode API réel
      const response = await api.delete(`${CONFIG.ENDPOINTS.SUPPLIERS}/${supplierId}`);

      if (response.success) {
        UI.showToast('Fournisseur supprimé', 'success');
        UI.closeModal();
        this.loadSuppliers();
      } else {
        UI.showToast(response.error || 'Erreur lors de la suppression', 'error');
      }

    } catch (error) {
      console.error('Erreur suppression fournisseur:', error);
      UI.showToast('Erreur lors de la suppression', 'error');
    }
  },

  clearSearch() {
    document.getElementById('supplierSearch').value = '';
    this.loadSuppliers();
  }
};
