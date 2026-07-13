/**
 * Module de scan de code-barres avec caméra
 * Utilise html5-qrcode pour la détection
 */

class BarcodeScanner {
  constructor() {
    this.scanner = null;
    this.isScanning = false;
    this.onScanSuccess = null;
    this.onScanError = null;
  }

  /**
   * Ouvre l'interface de scan avec la caméra
   */
  async open(onSuccess, onError) {
    this.onScanSuccess = onSuccess;
    this.onScanError = onError;

    // Créer la modale de scan
    this.createScannerModal();

    // Demander l'autorisation et démarrer le scan
    try {
      await this.startScanning();
    } catch (error) {
      console.error('Erreur lors du démarrage du scanner:', error);
      if (onError) {
        onError('Impossible d\'accéder à la caméra. Vérifie les autorisations.');
      }
      this.close();
    }
  }

  /**
   * Crée l'interface modale du scanner
   */
  createScannerModal() {
    // Supprimer l'ancienne modale si elle existe
    const oldModal = document.getElementById('barcode-scanner-modal');
    if (oldModal) {
      oldModal.remove();
    }

    const modal = document.createElement('div');
    modal.id = 'barcode-scanner-modal';
    modal.innerHTML = `
      <div class="scanner-overlay">
        <div class="scanner-container">
          <div class="scanner-header">
            <h3>📱 Scanner un code-barres</h3>
            <button class="scanner-close-btn" onclick="window.barcodeScanner.close()">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div class="scanner-body">
            <div id="barcode-reader" class="barcode-reader"></div>
            <div class="scanner-instructions">
              <p>Positionne le code-barres devant la caméra</p>
              <div class="scanner-guide">
                <div class="guide-line guide-top-left"></div>
                <div class="guide-line guide-top-right"></div>
                <div class="guide-line guide-bottom-left"></div>
                <div class="guide-line guide-bottom-right"></div>
              </div>
            </div>
            <div class="scanner-status" id="scanner-status">
              <span class="status-indicator"></span>
              <span id="scanner-status-text">Recherche de code-barres...</span>
            </div>
          </div>

          <div class="scanner-footer">
            <p class="scanner-hint">💡 Assure-toi d'avoir une bonne luminosité</p>
            <button class="btn-secondary" onclick="window.barcodeScanner.switchCamera()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                <circle cx="12" cy="13" r="4"></circle>
              </svg>
              Changer de caméra
            </button>
            <button class="btn-secondary" onclick="window.barcodeScanner.enterManually()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Saisir manuellement
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Ajouter les styles
    this.addStyles();
  }

  /**
   * Démarre le scan avec la caméra
   */
  async startScanning() {
    const config = {
      fps: 10,
      qrbox: { width: 250, height: 150 },
      aspectRatio: 1.0,
      formatsToSupport: [
        'EAN_13',
        'EAN_8',
        'CODE_128',
        'CODE_39',
        'UPC_A',
        'UPC_E'
      ]
    };

    // Utiliser html5-qrcode si disponible, sinon fallback sur prompt
    if (typeof Html5Qrcode !== 'undefined') {
      this.scanner = new Html5Qrcode('barcode-reader');

      await this.scanner.start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          this.handleScanSuccess(decodedText);
        },
        (errorMessage) => {
          // Ignorer les erreurs de scan (trop fréquentes)
        }
      );

      this.isScanning = true;
      this.updateStatus('Recherche en cours...', 'scanning');
    } else {
      // Fallback : saisie manuelle
      console.warn('html5-qrcode non disponible, fallback sur saisie manuelle');
      this.enterManually();
    }
  }

  /**
   * Gère le succès du scan
   */
  handleScanSuccess(barcode) {
    if (!this.isScanning) return;

    this.updateStatus(`Code détecté : ${barcode}`, 'success');

    // Attendre 500ms avant de fermer (feedback visuel)
    setTimeout(() => {
      if (this.onScanSuccess) {
        this.onScanSuccess(barcode);
      }
      this.close();
    }, 500);
  }

  /**
   * Met à jour le statut affiché
   */
  updateStatus(text, type = 'scanning') {
    const statusText = document.getElementById('scanner-status-text');
    const statusIndicator = document.querySelector('.status-indicator');

    if (statusText) {
      statusText.textContent = text;
    }

    if (statusIndicator) {
      statusIndicator.className = `status-indicator status-${type}`;
    }
  }

  /**
   * Change de caméra (avant/arrière)
   */
  async switchCamera() {
    if (!this.scanner || !this.isScanning) return;

    try {
      await this.scanner.stop();

      // Alterner entre caméra avant et arrière
      const facingMode = this.currentFacingMode === 'environment' ? 'user' : 'environment';
      this.currentFacingMode = facingMode;

      await this.scanner.start(
        { facingMode },
        {
          fps: 10,
          qrbox: { width: 250, height: 150 }
        },
        (decodedText) => {
          this.handleScanSuccess(decodedText);
        }
      );
    } catch (error) {
      console.error('Erreur lors du changement de caméra:', error);
      this.updateStatus('Erreur de caméra', 'error');
    }
  }

  /**
   * Permet la saisie manuelle du code-barres
   */
  enterManually() {
    this.close();

    const barcode = prompt('Entrez le code-barres du produit :');

    if (barcode && barcode.trim() !== '') {
      if (this.onScanSuccess) {
        this.onScanSuccess(barcode.trim());
      }
    }
  }

  /**
   * Ferme le scanner et libère la caméra
   */
  async close() {
    if (this.scanner && this.isScanning) {
      try {
        await this.scanner.stop();
      } catch (error) {
        console.error('Erreur lors de l\'arrêt du scanner:', error);
      }
    }

    this.isScanning = false;
    this.scanner = null;

    const modal = document.getElementById('barcode-scanner-modal');
    if (modal) {
      modal.remove();
    }
  }

  /**
   * Ajoute les styles CSS pour le scanner
   */
  addStyles() {
    if (document.getElementById('barcode-scanner-styles')) {
      return;
    }

    const styles = document.createElement('style');
    styles.id = 'barcode-scanner-styles';
    styles.textContent = `
      #barcode-scanner-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10000;
      }

      .scanner-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.95);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }

      .scanner-container {
        background: white;
        border-radius: 12px;
        max-width: 500px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      }

      .scanner-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #e2e8f0;
      }

      .scanner-header h3 {
        margin: 0;
        font-size: 20px;
        color: #0f172a;
      }

      .scanner-close-btn {
        background: none;
        border: none;
        cursor: pointer;
        padding: 8px;
        border-radius: 6px;
        transition: background 0.2s;
      }

      .scanner-close-btn:hover {
        background: #f1f5f9;
      }

      .scanner-body {
        padding: 20px;
        position: relative;
      }

      .barcode-reader {
        width: 100%;
        border-radius: 8px;
        overflow: hidden;
        background: #000;
        position: relative;
        min-height: 300px;
      }

      .barcode-reader video {
        width: 100%;
        height: auto;
        display: block;
      }

      .scanner-instructions {
        text-align: center;
        margin-top: 20px;
        color: #64748b;
        font-size: 14px;
      }

      .scanner-guide {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 250px;
        height: 150px;
        pointer-events: none;
      }

      .guide-line {
        position: absolute;
        width: 40px;
        height: 40px;
        border: 3px solid #10b981;
        border-radius: 4px;
      }

      .guide-top-left {
        top: 0;
        left: 0;
        border-right: none;
        border-bottom: none;
      }

      .guide-top-right {
        top: 0;
        right: 0;
        border-left: none;
        border-bottom: none;
      }

      .guide-bottom-left {
        bottom: 0;
        left: 0;
        border-right: none;
        border-top: none;
      }

      .guide-bottom-right {
        bottom: 0;
        right: 0;
        border-left: none;
        border-top: none;
      }

      .scanner-status {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 15px;
        padding: 12px;
        background: #f8fafc;
        border-radius: 6px;
      }

      .status-indicator {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #94a3b8;
      }

      .status-indicator.status-scanning {
        background: #3b82f6;
        animation: pulse 2s infinite;
      }

      .status-indicator.status-success {
        background: #10b981;
      }

      .status-indicator.status-error {
        background: #ef4444;
      }

      @keyframes pulse {
        0%, 100% {
          opacity: 1;
        }
        50% {
          opacity: 0.5;
        }
      }

      #scanner-status-text {
        font-size: 14px;
        color: #475569;
        font-weight: 500;
      }

      .scanner-footer {
        padding: 20px;
        border-top: 1px solid #e2e8f0;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .scanner-hint {
        text-align: center;
        color: #64748b;
        font-size: 13px;
        margin: 0;
      }

      .scanner-footer button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 20px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        border: 1px solid #e2e8f0;
        background: white;
        color: #0f172a;
      }

      .scanner-footer button:hover {
        background: #f8fafc;
        border-color: #2563eb;
        color: #2563eb;
      }

      @media (max-width: 768px) {
        .scanner-container {
          max-height: 100vh;
          border-radius: 0;
        }

        .barcode-reader {
          min-height: 250px;
        }
      }
    `;

    document.head.appendChild(styles);
  }
}

// Créer une instance globale
window.barcodeScanner = new BarcodeScanner();
