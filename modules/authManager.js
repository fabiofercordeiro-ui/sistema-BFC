export class AuthManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
        this.btnAdmin = document.getElementById('btn-admin');
        this.telaLogin = document.getElementById('tela-login');
        this.formLogin = document.getElementById('form-login');
        this.btnVoltarLogin = document.getElementById('btn-voltar-login');
        this.btnLogout = document.getElementById('btn-logout');
        this.painelAdmin = document.getElementById('painel-admin');
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.btnAdmin.addEventListener('click', () => this.abrirTelaLogin());
        this.btnVoltarLogin.addEventListener('click', () => this.fecharTelaLogin());
        this.formLogin.addEventListener('submit', (e) => this.realizarLogin(e));
        this.btnLogout.addEventListener('click', () => this.realizarLogout());
    }

    abrirTelaLogin() {
        this.telaLogin.style.display = 'flex';
    }

    fecharTelaLogin() {
        this.telaLogin.style.display = 'none';
    }

    realizarLogin(e) {
        e.preventDefault();
        
        // No password required - direct access
        this.fecharTelaLogin();
        this.painelAdmin.style.display = 'block';
        this.adminSystem.containerCliente.style.display = 'none';
        this.adminSystem.tabManager.mostrarAba('agendamentos');
    }

    realizarLogout() {
        this.painelAdmin.style.display = 'none';
        this.adminSystem.containerCliente.style.display = 'block';
    }
}

