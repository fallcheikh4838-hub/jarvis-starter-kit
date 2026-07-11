// Point d'entrée principal de l'application

document.addEventListener('DOMContentLoaded', async () => {
  // En mode mock, pas besoin d'auth - accès direct
  if (typeof MOCK_MODE === 'undefined' || !MOCK_MODE) {
    // Vérifier authentification seulement en mode API réel
    if (!Auth.isAuthenticated()) {
      window.location.href = '/index.html';
      return;
    }
  } else {
    // Mode mock : créer des tokens factices pour éviter les erreurs
    if (!Auth.isAuthenticated()) {
      localStorage.setItem('tijarti_access_token', 'demo-token-' + Date.now());
      localStorage.setItem('tijarti_tenant_id', 'demo-tenant-1');
      localStorage.setItem('tijarti_user', JSON.stringify({
        id: 1,
        email: 'demo@tijarti.com',
        full_name: 'Utilisateur Démo'
      }));
      console.log('🎭 Mode démo : Authentification automatique activée');
    }
  }

  // Initialiser la détection online/offline
  initOnlineDetection();

  // Initialiser la navigation
  initNavigation();

  // Initialiser les quick actions
  initQuickActions();

  // Initialiser le bouton logout
  initLogout();

  // Charger le dashboard par défaut
  await Dashboard.init();
});

function initOnlineDetection() {
  if (!navigator.onLine) {
    UI.showOfflineBanner();
  }
}

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');

  navItems.forEach(item => {
    item.addEventListener('click', async () => {
      const screenId = item.dataset.screen;

      // Changer d'écran
      UI.showScreen(screenId);

      // Charger les données de l'écran
      try {
        switch (screenId) {
          case 'screenAccueil':
            await Dashboard.init();
            break;

          case 'screenProduits':
            await Products.init();
            break;

          case 'screenClients':
            await Customers.init();
            break;

          case 'screenTiers':
            await Customers.init();
            await Suppliers.loadSuppliers();
            break;

          case 'screenCaisse':
            await Caisse.init();
            break;

          case 'screenStock':
            await Inventory.init();
            break;

          case 'screenParametres':
            // Pas de chargement nécessaire
            break;
        }
      } catch (error) {
        console.error('Erreur chargement écran:', error);
        UI.showToast('Erreur lors du chargement', 'error');
      }
    });
  });
}

function initQuickActions() {
  const quickActions = document.querySelectorAll('.quick-action-btn');

  quickActions.forEach(btn => {
    const action = btn.dataset.action;

    btn.addEventListener('click', async () => {
      switch (action) {
        case 'new-sale':
          // Rediriger vers la caisse (POS)
          UI.showScreen('screenCaisse');
          await Caisse.init();
          break;

        case 'adjust-stock':
          // Rediriger vers l'écran Stock
          UI.showScreen('screenStock');
          await Inventory.init();
          break;

        case 'new-customer':
          // Rediriger vers l'écran Clients avec le formulaire ouvert
          UI.showScreen('screenClients');
          await Customers.init();
          setTimeout(() => {
            Customers.showAddForm(true);  // true = auto-ouvrir
          }, 200);
          break;

        case 'new-tier':
          // Rediriger vers l'écran Tiers
          UI.showScreen('screenTiers');
          await Customers.init();
          await Suppliers.loadSuppliers();
          break;

        case 'new-product':
          // Rediriger vers l'écran Produits avec le formulaire ouvert
          UI.showScreen('screenProduits');
          await Products.init();
          setTimeout(() => {
            Products.showAddForm(true);  // true = auto-ouvrir sur onglet Nouveau
          }, 200);
          break;

        case 'reports':
          UI.showToast('Fonctionnalité à venir: Rapports');
          break;
      }
    });
  });
}

function initLogout() {
  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      const confirm = window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?');
      if (confirm) {
        await Auth.logout();
      }
    });
  }
}
