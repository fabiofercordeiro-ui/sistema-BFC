import { CalendarManager } from './calendarManager.js';
import { FinanceiroManager } from './financeiroManager.js';
import { ServicosManager } from './servicosManager.js';
import { ManualManager } from './manualManager.js';
import { AuthManager } from './authManager.js';
import { TabManager } from './tabManager.js';
import { ImageUploadManager } from './imageUploadManager.js';
import { NotificationManager } from './notificationManager.js';

export class AdminSystem {
    constructor() {
        this.agendamentosDB = JSON.parse(localStorage.getItem('agendamentos') || '[]');
        this.servicosDB = JSON.parse(localStorage.getItem('servicos') || '[]');

        this.calendarManager = new CalendarManager();
        this.financeiroManager = new FinanceiroManager(this);
        this.servicosManager = new ServicosManager(this);
        this.manualManager = new ManualManager(this);
        this.authManager = new AuthManager(this);
        this.tabManager = new TabManager(this);
        this.imageUploadManager = new ImageUploadManager(this);
        this.notificationManager = new NotificationManager();

        this.calendarManager.agendamentosDB = this.agendamentosDB;

        this.initializeServicos();
        this.setupImageUpload();
        this.containerCliente = document.getElementById('container-cliente');
        
        // Setup offline functionality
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
            this.showNotification('Conexão restaurada! 🟢', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.showNotification('Sem conexão com internet. App funcionando offline. 🔴', 'warning');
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

    init() {
        this.authManager.init();
        this.tabManager.init();
        this.setupFormEventListeners();
    }

    initializeServicos() {
        if (this.servicosDB.length === 0) {
            this.servicosDB = [
                { id: 1, nome: 'Corte de Cabelo', preco: 30, tempo: 40, imagem: null },
                { id: 2, nome: 'Corte Combo', preco: 40, tempo: 60, imagem: null }
            ];
            localStorage.setItem('servicos', JSON.stringify(this.servicosDB));
        }
        
        // Dispara evento para notificar que os serviços foram carregados
        setTimeout(() => {
            window.dispatchEvent(new CustomEvent('servicosCarregados'));
        }, 100);
    }

    setupFormEventListeners() {
        // Formulário de novo serviço
        document.getElementById('form-novo-servico').addEventListener('submit', (e) => {
            e.preventDefault();
            this.servicosManager.adicionarServico(e);
        });

        // Agendamento manual
        document.getElementById('form-agendamento-manual').addEventListener('submit', (e) => {
            e.preventDefault();
            this.manualManager.agendamentoManual(e);
        });
    }

    setupImageUpload() {
        // removed - moved to ImageUploadManager
    }

    enviarLembreteWhatsApp(telefone, nome, servico, data, horario) {
        // removed - moved to WhatsAppManager
    }

    excluirAgendamento(id) {
        // removed - moved to AppointmentManager
    }

    mostrarModalConfirmacao(id) {
        // removed - moved to AppointmentManager
    }

    fecharModalConfirmacao() {
        // removed - moved to AppointmentManager
    }

    reagendarAgendamento(id) {
        // removed - moved to AppointmentManager
    }

    renderizarCalendarioManual() {
        // removed - moved to CalendarManager
    }

    selecionarData(data) {
        // removed - moved to CalendarManager
    }

    selecionarDataManual(data) {
        // removed - moved to CalendarManager
    }
}