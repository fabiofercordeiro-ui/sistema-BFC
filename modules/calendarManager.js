export class CalendarManager {
    constructor() {
        this.mesAtual = new Date().getMonth();
        this.anoAtual = new Date().getFullYear();
        this.dataSelecionada = null;

        this.btnMesAnterior = document.getElementById('btn-mes-anterior');
        this.btnMesProximo = document.getElementById('btn-mes-proximo');
        this.mesAnoElement = document.getElementById('mes-ano');
        this.calendarioElement = document.getElementById('calendario');
        this.tituloDataSelecionada = document.getElementById('titulo-data-selecionada');

        // Elementos do calendário manual
        this.manualBtnMesAnterior = document.getElementById('btn-manual-mes-anterior');
        this.manualBtnMesProximo = document.getElementById('btn-manual-mes-proximo');
        this.manualMesAnoElement = document.getElementById('manual-mes-ano');
        this.manualCalendarioElement = document.getElementById('manual-calendario');

        this.setupEventListeners();
    }

    initManualCalendar(adminSystem) {
        this.adminSystem = adminSystem;
        this.mesAtualManual = new Date().getMonth();
        this.anoAtualManual = new Date().getFullYear();
        this.dataSelecionadaManual = null;

        this.renderizarCalendarioManual();
    }

    setupEventListeners() {
        if (this.btnMesAnterior) this.btnMesAnterior.addEventListener('click', () => this.mudarMes(-1));
        if (this.btnMesProximo) this.btnMesProximo.addEventListener('click', () => this.mudarMes(1));
        
        if (this.manualBtnMesAnterior) {
            this.manualBtnMesAnterior.addEventListener('click', () => this.mudarMesManual(-1));
        }
        if (this.manualBtnMesProximo) {
            this.manualBtnMesProximo.addEventListener('click', () => this.mudarMesManual(1));
        }
    }

    mudarMes(direcao) {
        this.mesAtual += direcao;
        if (this.mesAtual > 11) {
            this.mesAtual = 0;
            this.anoAtual++;
        } else if (this.mesAtual < 0) {
            this.mesAtual = 11;
            this.anoAtual--;
        }
        this.renderizarCalendario();
    }

    mudarMesManual(direcao) {
        this.mesAtualManual += direcao;
        if (this.mesAtualManual > 11) {
            this.mesAtualManual = 0;
            this.anoAtualManual++;
        } else if (this.mesAtualManual < 0) {
            this.mesAtualManual = 11;
            this.anoAtualManual--;
        }
        this.renderizarCalendarioManual();
    }

    renderizarCalendario() {
        const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                       'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

        this.mesAnoElement.textContent = `${meses[this.mesAtual]} ${this.anoAtual}`;

        const primeiroDia = new Date(this.anoAtual, this.mesAtual, 1).getDay();
        const diasNoMes = new Date(this.anoAtual, this.mesAtual + 1, 0).getDate();

        let html = '<div class="dias-semana">';
        const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        diasSemana.forEach(dia => {
            html += `<div class="dia-semana-header">${dia}</div>`;
        });
        html += '</div><div class="dias-mes">';

        // Espaços vazios antes do primeiro dia
        for (let i = 0; i < primeiroDia; i++) {
            html += '<div class="dia-calendario vazio"></div>';
        }

        // Dias do mês
        for (let dia = 1; dia <= diasNoMes; dia++) {
            const data = new Date(this.anoAtual, this.mesAtual, dia);
            // Formata a data no padrão ISO sem considerar o fuso horário
            const dataISO = new Date(this.anoAtual, this.mesAtual, dia).toISOString().split('T')[0];
            const diaSemana = data.getDay();

            // Verifica se é dia válido (terça a domingo)
            const diaValido = diaSemana >= 2 || diaSemana === 0;

            // Conta agendamentos do dia usando comparação precisa de datas
            const agendamentosDoDia = this.agendamentosDB.filter(ag => {
                const dataAgendamento = new Date(ag.data);
                const dataSelecionada = new Date(dataISO);
                
                // Compara apenas dia, mês e ano
                return dataAgendamento.getDate() === dataSelecionada.getDate() &&
                       dataAgendamento.getMonth() === dataSelecionada.getMonth() &&
                       dataAgendamento.getFullYear() === dataSelecionada.getFullYear();
            });
            const temAgendamentos = agendamentosDoDia.length > 0;

            html += `<div class="dia-calendario ${diaValido ? '' : 'invalido'} ${this.dataSelecionada === dataISO ? 'selecionado' : ''}" 
                        data-data="${dataISO}" 
                        ${!diaValido ? '' : 'style="cursor: pointer;"'}
                        title="${!diaValido ? 'Barbearia fechada' : temAgendamentos ? `${agendamentosDoDia.length} agendamento(s)` : 'Nenhum agendamento'}">
                        <span class="numero-dia">${dia}</span>
                        ${temAgendamentos ? `<span class="indicador-agendamentos">${agendamentosDoDia.length}</span>` : ''}
                    </div>`;
        }

        html += '</div>';
        this.calendarioElement.innerHTML = html;

        // Adiciona event listeners aos dias
        document.querySelectorAll('.dia-calendario:not(.vazio):not(.invalido)').forEach(diaElement => {
            diaElement.addEventListener('click', () => {
                const data = diaElement.dataset.data;
                this.selecionarData(data);
            });
        });
    }

    renderizarCalendarioManual() {
        const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                       'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

        this.manualMesAnoElement.textContent = `${meses[this.mesAtualManual]} ${this.anoAtualManual}`;

        const primeiroDia = new Date(this.anoAtualManual, this.mesAtualManual, 1).getDay();
        const diasNoMes = new Date(this.anoAtualManual, this.mesAtualManual + 1, 0).getDate();

        let html = '<div class="dias-semana">';
        const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        diasSemana.forEach(dia => {
            html += `<div class="dia-semana-header">${dia}</div>`;
        });
        html += '</div><div class="dias-mes">';

        // Espaços vazios antes do primeiro dia
        for (let i = 0; i < primeiroDia; i++) {
            html += '<div class="dia-calendario vazio"></div>';
        }

        // Dias do mês
        for (let dia = 1; dia <= diasNoMes; dia++) {
            const data = new Date(this.anoAtualManual, this.mesAtualManual, dia);
            const dataISO = data.toISOString().split('T')[0];
            const diaSemana = data.getDay();

            // Verifica se é dia válido (terça a domingo)
            const diaValido = diaSemana >= 2 || diaSemana === 0;

            html += `<div class="dia-calendario ${diaValido ? '' : 'invalido'} ${this.dataSelecionadaManual === dataISO ? 'selecionado' : ''}" 
                        data-data="${dataISO}" 
                        ${!diaValido ? '' : 'style="cursor: pointer;"'}
                        title="${!diaValido ? 'Barbearia fechada' : 'Clique para selecionar'}">
                        <span class="numero-dia">${dia}</span>
                    </div>`;
        }

        html += '</div>';
        this.manualCalendarioElement.innerHTML = html;

        // Adiciona event listeners aos dias
        document.querySelectorAll('#manual-calendario .dia-calendario:not(.vazio):not(.invalido)').forEach(diaElement => {
            diaElement.addEventListener('click', () => {
                const data = diaElement.dataset.data;
                this.selecionarDataManual(data);
            });
        });
    }

    selecionarData(data) {
        this.dataSelecionada = data;
        const dataObj = new Date(data);
        // Ajusta para o fuso horário local
        dataObj.setMinutes(dataObj.getMinutes() + dataObj.getTimezoneOffset());
        
        const nomeDia = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][dataObj.getDay()];
        const dia = dataObj.getDate();
        const mes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                     'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'][dataObj.getMonth()];

        this.tituloDataSelecionada.textContent = `Agendamentos - ${nomeDia}, ${dia} de ${mes} de ${dataObj.getFullYear()}`;

        this.renderizarCalendario();
        this.carregarAgendamentosPorData(data);
    }

    selecionarDataManual(data) {
        this.dataSelecionadaManual = data;
        document.getElementById('data-manual').value = data;
        
        // Atualiza visual do calendário
        document.querySelectorAll('#manual-calendario .dia-calendario').forEach(dia => {
            dia.classList.remove('selecionado');
        });
        document.querySelector(`#manual-calendario .dia-calendario[data-data="${data}"]`).classList.add('selecionado');

        // Carrega horários disponíveis
        this.carregarHorariosManual(data);
    }

    carregarAgendamentosPorData(data) {
        const lista = document.getElementById('lista-agendamentos');
        // Compara as datas no formato ISO sem considerar o fuso horário
        const agendamentosDoDia = this.agendamentosDB.filter(ag => {
            const dataAgendamento = new Date(ag.data);
            const dataSelecionada = new Date(data);
            
            // Compara apenas dia, mês e ano
            return dataAgendamento.getDate() === dataSelecionada.getDate() &&
                   dataAgendamento.getMonth() === dataSelecionada.getMonth() &&
                   dataAgendamento.getFullYear() === dataSelecionada.getFullYear();
        });
        
        const temAgendamentos = agendamentosDoDia.length > 0;

        if (!temAgendamentos) {
            lista.innerHTML = '<p style="text-align: center; color: #ccc; font-size: 1.2rem; padding: 2rem;">Nenhum agendamento para esta data</p>';
            return;
        }

        // Ordena os agendamentos por horário
        agendamentosDoDia.sort((a, b) => {
            const horaA = a.horario.split(':').map(Number);
            const horaB = b.horario.split(":").map(Number);
            return (horaA[0] * 60 + horaA[1]) - (horaB[0] * 60 + horaB[1]);
        });

        lista.innerHTML = agendamentosDoDia.map(ag => {
            const dataFormatada = new Date(ag.data).toLocaleDateString('pt-BR');
            return `
                <div class="item-agendamento">
                    <div>
                        <h4>${ag.nome} ${ag.sobrenome}</h4>
                        <p><strong>Serviço:</strong> ${ag.servicoNome}</p>
                        <p><strong>Horário:</strong> ${ag.horario}</p>
                        <p><strong>Telefone:</strong> ${ag.telefone}</p>
                        <p><strong>Valor:</strong> R$ ${ag.preco}</p>
                    </div>
                    <div class="acoes-agendamento">
                        <button class="btn-whatsapp" onclick="window.adminSystem.enviarLembreteWhatsApp('${ag.telefone}', '${ag.nome}', '${ag.servicoNome}', '${dataFormatada}', '${ag.horario}')" title="Enviar lembrete por WhatsApp">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-.99c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.52 2 12.04 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                            </svg>
                        </button>
                        <button class="btn-reagendar" onclick="window.adminSystem.reagendarAgendamento(${ag.id})" title="Reagendar agendamento">Reagendar</button>
                        <button class="btn-excluir" onclick="window.adminSystem.excluirAgendamento(${ag.id})" title="Excluir agendamento">Excluir</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    carregarHorariosManual(data) {
        const horariosContainer = document.getElementById('horarios-manual-container');
        horariosContainer.innerHTML = '';

        const dataObj = new Date(data);
        const diaSemana = dataObj.getDay();
        const hoje = new Date();
        const hojeISO = hoje.toISOString().split('T')[0];
        const dataSelecionadaISO = dataObj.toISOString().split('T')[0];

        let horaInicio, horaFim;

        if (diaSemana === 0) { // Domingo
            horaInicio = 11;
            horaFim = 16;
        } else { // Terça a Sábado
            horaInicio = 10;
            horaFim = 21;
        }

        // Se for a data de hoje, ajusta a hora inicial para não mostrar horários passados
        if (dataSelecionadaISO === hojeISO) {
            const horaAtual = hoje.getHours();
            const minutoAtual = hoje.getMinutes();
            
            // Se já passou das 21h, não mostra nenhum horário
            if (horaAtual >= 21) {
                horariosContainer.innerHTML = '<p style="color: #ccc; text-align: center; padding: 2rem;">Nenhum horário disponível para hoje</p>';
                return;
            }
            
            // Ajusta a hora inicial para não mostrar horários passados
            if (horaAtual >= horaInicio) {
                horaInicio = horaAtual;
                // Se estiver no meio de um horário, começa do próximo
                if (minutoAtual >= 30) {
                    horaInicio++;
                }
            }
        }

        // Busca agendamentos existentes para esta data
        const agendamentosDB = JSON.parse(localStorage.getItem('agendamentos') || '[]');
        const agendamentosDoDia = agendamentosDB.filter(ag => ag.data === data);

        for (let hora = horaInicio; hora < horaFim; hora++) {
            for (let minuto = 0; minuto < 60; minuto += 20) {
                const horario = `${hora.toString().padStart(2, '0')}:${minuto.toString().padStart(2, '0')}`;

                // Verifica se já existe agendamento para este horário
                const agendamentoExiste = agendamentosDoDia.some(ag => ag.horario === horario);

                const horarioCard = document.createElement('div');
                horarioCard.className = 'horario-card';
                horarioCard.textContent = horario;

                if (agendamentoExiste) {
                    horarioCard.classList.add('indisponivel');
                    horarioCard.style.cursor = 'not-allowed';
                    horarioCard.style.opacity = '0.3';
                    horarioCard.title = 'Horário indisponível';
                    horarioCard.textContent = 'Ocupado';
                } else {
                    horarioCard.addEventListener('click', () => {
                        document.querySelectorAll('#horarios-manual-container .horario-card').forEach(h => h.classList.remove('selecionado'));
                        horarioCard.classList.add('selecionado');
                        document.getElementById('horario-manual').value = horario;
                    });
                }

                horariosContainer.appendChild(horarioCard);
            }
        }
    }
}