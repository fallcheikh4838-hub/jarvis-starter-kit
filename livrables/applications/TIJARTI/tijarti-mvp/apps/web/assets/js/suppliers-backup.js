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

    container.innerHTML = suppliers.map(supplier => `
      <div class="customer-row" data-supplier-id="${supplier.id}" onclick="Suppliers.showDetails(${supplier.id})">
        <div class="customer-info">
          <div class="customer-name">${UI.escapeHtml(supplier.full_name)}</div>
          <div class="customer-phone">${UI.escapeHtml(supplier.phone)}</div>
          ${supplier.email ? `<div class="customer-email">${UI.escapeHtml(supplier.email)}</div>` : ''}
        </div>
        <div class="credit-badge ${supplier.balance_due > 0 ? 'warning' : 'ok'}">
          ${supplier.balance_due > 0 ? `Dette: ${UI.formatAmount(supplier.balance_due)}` : 'À jour'}
        </div>
      </div>
    `).join('');
  },

  showAddForm() {
    const modalContent = `
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-title">Nouveau Fournisseur</div>
          <button class="modal-close" onclick="UI.closeModal()">&times;</button>
        </div>
        <form id="addSupplierForm" class="modal-body" onsubmit="Suppliers.submitForm(event)">
          <div class="form-group">
            <label for="supplierName">Nom complet / Raison sociale *</label>
            <input type="text" id="supplierName" name="full_name" class="input-field" required placeholder="Ex: SMAG Distribution">
          </div>

          <div class="form-group">
            <label for="supplierPhone">Téléphone *</label>
            <input type="tel" id="supplierPhone" name="phone" class="input-field" required placeholder="+222 XX XX XX XX">
          </div>

          <div class="form-group">
            <label for="supplierEmail">Email</label>
            <input type="email" id="supplierEmail" name="email" class="input-field" placeholder="contact@fournisseur.mr">
          </div>

          <div class="form-group">
            <label for="supplierAddress">Adresse</label>
            <textarea id="supplierAddress" name="address" class="input-field" rows="2" placeholder="Adresse complète"></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" onclick="UI.closeModal()">Annuler</button>
            <button type="submit" class="btn btn-primary" class="btn btn-primary">Enregistrer</button>
          </div>
        </form>
      </div>
    `;

    UI.showModal(html);

    document.getElementById('addSupplierForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.addSupplier(new FormData(e.target));
    });
  },

  async addSupplier(formData) {
    const supplierData = {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      email: formData.get('email') || null,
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
