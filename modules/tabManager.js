export class TabManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
        this.abaBtns = document.querySelectorAll('.aba-btn');
        this.abaConteudos = document.querySelectorAll('.aba-conteudo');
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.abaBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const aba = btn.dataset.aba;
                this.mostrarAba(aba);
            });
        });
    }

    mostrarAba(abaNome) {
        this.abaBtns.forEach(btn => btn.classList.remove('active'));
        this.abaConteudos.forEach(conteudo => conteudo.style.display = 'none');

        document.querySelector(`[data-aba="${abaNome}"]`).classList.add('active');
        document.getElementById(`aba-${abaNome}`).style.display = 'block';

        if (abaNome === 'agendamentos') {
            this.adminSystem.calendarManager.agendamentosDB = this.adminSystem.agendamentosDB;
            this.adminSystem.calendarManager.renderizarCalendario();
        }
        if (abaNome === 'servicos') this.adminSystem.servicosManager.carregarServicos();
        if (abaNome === 'manual') {
            this.adminSystem.manualManager.carregarServicosManual();
            this.adminSystem.calendarManager.initManualCalendar(this.adminSystem);
        }
        if (abaNome === 'financeiro') this.adminSystem.financeiroManager.carregarFinanceiro();
    }
}

