export class NotificationManager {
    constructor() {
        this.setupOfflineFunctionality();
    }

    setupOfflineFunctionality() {
        // Handle app installation prompt
        let deferredPrompt;

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;

            // Show install button or banner
            const installButton = document.createElement('button');
            installButton.textContent = 'Instalar App';
            installButton.className = 'install-button';
            installButton.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: linear-gradient(45deg, #ff6b6b, #ffa500);
                color: white;
                border: none;
                border-radius: 25px;
                padding: 15px 25px;
                font-size: 16px;
                font-weight: bold;
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(255, 107, 107, 0.4);
                z-index: 1000;
                transition: all 0.3s ease;
            `;

            installButton.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    if (outcome === 'accepted') {
                        installButton.remove();
                    }
                }
            });

            document.body.appendChild(installButton);
        });

        // Handle online/offline status
        window.addEventListener('online', () => {
            this.showNotification('Conexão restaurada! ', 'success');
        });

        window.addEventListener('offline', () => {
            this.showNotification('Sem conexão com internet. App funcionando offline. ', 'warning');
        });
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : '#ff9800'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            font-weight: bold;
            z-index: 2000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            font-family: Arial, sans-serif;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}