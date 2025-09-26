export class FinanceiroManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
    }

    carregarFinanceiro() {
        this.calcularGanhos();
        this.setupFiltrosFinanceiro();
    }

    setupFiltrosFinanceiro() {
        document.getElementById('btn-filtrar').addEventListener('click', () => this.filtrarPorPeriodo());
        document.getElementById('btn-limpar').addEventListener('click', () => this.limparFiltros());
    }

    calcularGanhos(dataInicio = null, dataFim = null) {
        const agendamentos = JSON.parse(localStorage.getItem('agendamentos') || '[]');
        const hoje = new Date();
        // Normaliza a data de hoje para comparar apenas a data sem horário
        const hojeISO = hoje.toISOString().split('T')[0];

        let ganhosDia = 0;
        let ganhosSemana = 0;
        let ganhosMes = 0;
        let ganhosTotal = 0;

        const detalhesServicos = {};

        agendamentos.forEach(ag => {
            // Validate date before processing
            const dataAg = new Date(ag.data);
            if (isNaN(dataAg.getTime())) {
                console.warn('Invalid date found in agendamento:', ag);
                return; // Skip this agendamento if date is invalid
            }
            
            // Normaliza a data do agendamento
            const dataAgISO = dataAg.toISOString().split('T')[0];
            const valor = parseFloat(ag.preco);

            // Verifica se está no período filtrado
            if (dataInicio && dataFim) {
                const dataInicioObj = new Date(dataInicio);
                const dataFimObj = new Date(dataFim);
                if (dataAg < dataInicioObj || dataAg > dataFimObj) return;
            }

            ganhosTotal += valor;

            // Ganhos do dia - compara apenas as datas sem horário
            if (dataAgISO === hojeISO) {
                ganhosDia += valor;
            }

            // Ganhos da semana
            const inicioSemana = new Date(hoje);
            inicioSemana.setDate(hoje.getDate() - hoje.getDay());
            inicioSemana.setHours(0, 0, 0, 0);
            const fimSemana = new Date(inicioSemana);
            fimSemana.setDate(inicioSemana.getDate() + 6);
            fimSemana.setHours(23, 59, 59, 999);

            if (dataAg >= inicioSemana && dataAg <= fimSemana) {
                ganhosSemana += valor;
            }

            // Ganhos do mês
            if (dataAg.getMonth() === hoje.getMonth() && dataAg.getFullYear() === hoje.getFullYear()) {
                ganhosMes += valor;
            }

            // Detalhes por serviço
            if (!detalhesServicos[ag.servicoNome]) {
                detalhesServicos[ag.servicoNome] = { quantidade: 0, valor: 0 };
            }
            detalhesServicos[ag.servicoNome].quantidade++;
            detalhesServicos[ag.servicoNome].valor += valor;
        });

        // Atualiza valores na interface
        document.getElementById('ganhos-dia').textContent = `R$ ${ganhosDia.toFixed(2).replace('.', ',')}`;
        document.getElementById('ganhos-semana').textContent = `R$ ${ganhosSemana.toFixed(2).replace('.', ',')}`;
        document.getElementById('ganhos-mes').textContent = `R$ ${ganhosMes.toFixed(2).replace('.', ',')}`;
        document.getElementById('ganhos-total').textContent = `R$ ${ganhosTotal.toFixed(2).replace('.', ',')}`;

        // Atualiza lista de serviços
        const listaServicos = document.getElementById('lista-servicos-financeiro');
        listaServicos.innerHTML = '';

        Object.entries(detalhesServicos).forEach(([servico, dados]) => {
            const item = document.createElement('div');
            item.className = 'item-servico-financeiro';
            item.innerHTML = `
                <h5>${servico}</h5>
                <p><strong>Quantidade:</strong> ${dados.quantidade}</p>
                <p><strong>Valor Total:</strong> R$ ${dados.valor.toFixed(2).replace('.', ',')}</p>
                <p><strong>Média:</strong> R$ ${(dados.valor / dados.quantidade).toFixed(2).replace('.', ',')}</p>
            `;
            listaServicos.appendChild(item);
        });

        // Atualiza lista de agendamentos filtrados
        this.atualizarAgendamentosFiltrados(dataInicio, dataFim);
    }

    filtrarPorPeriodo() {
        const dataInicio = document.getElementById('data-inicio').value;
        const dataFim = document.getElementById('data-fim').value;

        if (!dataInicio || !dataFim) {
            alert('Por favor, selecione as datas inicial e final');
            return;
        }

        this.calcularGanhos(dataInicio, dataFim);
    }

    limparFiltros() {
        document.getElementById('data-inicio').value = '';
        document.getElementById('data-fim').value = '';
        this.calcularGanhos();
    }

    atualizarAgendamentosFiltrados(dataInicio, dataFim) {
        const agendamentos = JSON.parse(localStorage.getItem('agendamentos') || '[]');
        const container = document.getElementById('lista-agendamentos-filtrados');
        
        let agendamentosFiltrados = agendamentos;

        if (dataInicio && dataFim) {
            agendamentosFiltrados = agendamentos.filter(ag => {
                const dataAg = new Date(ag.data);
                if (isNaN(dataAg.getTime())) return false; // Skip invalid dates
                const dataInicioObj = new Date(dataInicio);
                const dataFimObj = new Date(dataFim);
                return dataAg >= dataInicioObj && dataAg <= dataFimObj;
            });
        } else {
            // Mostra apenas os últimos 30 dias por padrão
            const trintaDiasAtras = new Date();
            trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);

            agendamentosFiltrados = agendamentos.filter(ag => {
                const dataAg = new Date(ag.data);
                return !isNaN(dataAg.getTime()) && dataAg >= trintaDiasAtras;
            });
        }

        if (!container) return; // Add null check

        container.innerHTML = '';

        if (agendamentosFiltrados.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #ccc; padding: 2rem;">Nenhum agendamento encontrado no período</p>';
            return;
        }

        // Ordena por data decrescente
        agendamentosFiltrados.sort((a, b) => {
            const dataA = new Date(a.data);
            const dataB = new Date(b.data);
            if (isNaN(dataA.getTime()) || isNaN(dataB.getTime())) return 0;
            return dataB - dataA;
        });

        agendamentosFiltrados.forEach(ag => {
            const dataAg = new Date(ag.data);
            if (isNaN(dataAg.getTime())) return; // Skip invalid dates
            
            const item = document.createElement('div');
            item.className = 'item-agendamento-filtro';
            const dataFormatada = dataAg.toLocaleDateString('pt-BR');

            item.innerHTML = `
                <div>
                    <h5>${ag.nome} ${ag.sobrenome}</h5>
                    <p><strong>Data:</strong> ${dataFormatada}</p>
                    <p><strong>Horário:</strong> ${ag.horario}</p>
                    <p><strong>Serviço:</strong> ${ag.servicoNome}</p>
                </div>
                <div>
                    <p><strong>Valor:</strong> R$ ${parseFloat(ag.preco).toFixed(2).replace('.', ',')}</p>
                </div>
            `;
            container.appendChild(item);
        });
    }
}