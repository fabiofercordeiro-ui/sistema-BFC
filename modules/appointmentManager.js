export class AppointmentManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
    }

    excluirAgendamento(id) {
        this.mostrarModalConfirmacao(id);
    }

    mostrarModalConfirmacao(id) {
        // Cria o modal se não existir
        let modal = document.getElementById('modal-confirmacao');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-confirmacao';
            modal.className = 'modal-confirmacao';
            modal.innerHTML = `
                <div class="modal-conteudo">
                    <h3>⚠️ Confirmar Exclusão</h3>
                    <p>Tem certeza que deseja excluir este agendamento?<br>Esta ação não pode ser desfeita.</p>
                    <div class="modal-botoes">
                        <button class="btn-confirmar" id="btn-confirmar-exclusao">Sim, excluir</button>
                        <button class="btn-cancelar" id="btn-cancelar-exclusao">Cancelar</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        // Adiciona event listeners
        const btnConfirmar = document.getElementById('btn-confirmar-exclusao');
        const btnCancelar = document.getElementById('btn-cancelar-exclusao');

        const confirmarExclusao = () => {
            this.adminSystem.agendamentosDB = this.adminSystem.agendamentosDB.filter(ag => ag.id !== id);
            localStorage.setItem('agendamentos', JSON.stringify(this.adminSystem.agendamentosDB));
            this.adminSystem.calendarManager.agendamentosDB = this.adminSystem.agendamentosDB;
            this.adminSystem.calendarManager.renderizarCalendario();

            // Recarrega os agendamentos da data selecionada
            if (this.adminSystem.calendarManager.dataSelecionada) {
                this.adminSystem.calendarManager.carregarAgendamentosPorData(this.adminSystem.calendarManager.dataSelecionada);
            }

            this.fecharModalConfirmacao();
        };

        const fecharModal = () => {
            this.fecharModalConfirmacao();
        };

        btnConfirmar.onclick = confirmarExclusao;
        btnCancelar.onclick = fecharModal;

        // Adiciona evento para fechar ao clicar fora do modal
        modal.onclick = (e) => {
            if (e.target === modal) {
                fecharModal();
            }
        };

        // Adiciona evento para fechar com ESC
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                fecharModal();
                document.removeEventListener('keydown', handleEsc);
            }
        };
        document.addEventListener('keydown', handleEsc);

        // Mostra o modal com animação
        setTimeout(() => {
            modal.classList.add('ativo');
        }, 10);
    }

    fecharModalConfirmacao() {
        const modal = document.getElementById('modal-confirmacao');
        if (modal) {
            modal.classList.remove('ativo');
            setTimeout(() => {
                modal.remove();
            }, 300);
        }
    }

    reagendarAgendamento(id) {
        const agendamento = this.adminSystem.agendamentosDB.find(ag => ag.id === id);
        if (!agendamento) return;

        // Store the current agendamento for the reschedule function
        window.agendamentoParaReagendar = agendamento;

        // Switch to manual tab which has the calendar and time selection
        this.adminSystem.tabManager.mostrarAba('manual');

        // Pre-fill the form with existing data
        document.getElementById('nome-manual').value = agendamento.nome;
        document.getElementById('telefone-manual').value = agendamento.telefone;
        document.getElementById('servico-manual').value = this.adminSystem.servicosDB.find(s => s.nome === agendamento.servicoNome)?.id || '';

        // Mark the current agendamento for deletion after reschedule
        window.agendamentoParaExcluir = id;
    }
}