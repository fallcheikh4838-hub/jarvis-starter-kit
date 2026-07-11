// Gestion de l'interface utilisateur
const UI = {
  // Navigation entre écrans
  showScreen(screenId) {
    // Masquer tous les écrans
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });

    // Afficher l'écran demandé
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
      targetScreen.classList.add('active');
    }

    // Mettre à jour la navigation active
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });

    const navItem = document.querySelector(`[data-screen="${screenId}"]`);
    if (navItem) {
      navItem.classList.add('active');
    }
  },

  // Notifications toast (simple)
  showToast(message, type = 'success') {
    // Pour l'instant, utiliser alert
    // TODO: Implémenter un système de toast personnalisé
    if (type === 'error') {
      alert('❌ ' + message);
    } else if (type === 'warning') {
      alert('⚠️ ' + message);
    } else {
      alert('✓ ' + message);
    }
  },

  // Banner offline
  showOfflineBanner() {
    const banner = document.getElementById('offlineBanner');
    if (banner) {
      banner.classList.add('show');
    }

    const indicator = document.getElementById('syncStatus');
    const statusText = document.getElementById('statusText');

    if (indicator) indicator.classList.add('offline');
    if (statusText) statusText.textContent = 'Hors ligne';
  },

  hideOfflineBanner() {
    const banner = document.getElementById('offlineBanner');
    if (banner) {
      banner.classList.remove('show');
    }

    const indicator = document.getElementById('syncStatus');
    const statusText = document.getElementById('statusText');

    if (indicator) indicator.classList.remove('offline');
    if (statusText) statusText.textContent = 'Synchronisé';
  },

  // Loader global
  showLoader() {
    // TODO: Implémenter loader global
    console.log('Loading...');
  },

  hideLoader() {
    // TODO: Cacher loader
    console.log('Loaded');
  },

  // Formater la date
  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // Différence en secondes

    if (diff < 60) return 'À l\'instant';
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)}j`;

    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  },

  // Formater le montant
  formatAmount(amount) {
    return amount.toLocaleString('fr-FR');
  },

  // Échapper les caractères HTML pour éviter les injections XSS
  escapeHtml(text) {
    if (!text) return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, m => map[m]);
  },

  // Système de modales
  showModal(content) {
    // Supprimer modale existante si présente
    this.closeModal();

    const modalHTML = `
      <div class="modal-overlay" id="appModal">
        ${content}
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Fermer au clic sur overlay
    document.getElementById('appModal').addEventListener('click', (e) => {
      if (e.target.id === 'appModal') {
        this.closeModal();
      }
    });

    // Fermer avec Escape
    document.addEventListener('keydown', this._handleEscape);
  },

  closeModal() {
    const modal = document.getElementById('appModal');
    if (modal) {
      modal.remove();
    }
    document.removeEventListener('keydown', this._handleEscape);
  },

  _handleEscape(e) {
    if (e.key === 'Escape') {
      UI.closeModal();
    }
  }
};

// Détecter changement connexion
window.addEventListener('online', () => {
  UI.hideOfflineBanner();
  UI.showToast('Connexion rétablie', 'success');
});

window.addEventListener('offline', () => {
  UI.showOfflineBanner();
});
