export class BookingSystem {
    constructor() {
        this.agendamento = {
            servico: null,
            preco: null,
            tempo: null,
            data: null,
            horario: null,
            nome: null,
            sobrenome: null,
            telefone: null
        };

        this.etapaServico = document.getElementById('etapa-servico');
        this.etapaDataHorario = document.getElementById('etapa-data-horario');
        this.etapaDados = document.getElementById('etapa-dados');
        this.resumo = document.getElementById('resumo');

        this.agendamentosDB = JSON.parse(localStorage.getItem('agendamentos') || '[]');
    }

    init() {
        this.setupEventListeners();
        
        // Tenta carregar os serviços imediatamente
        this.carregarServicosCliente();
        
        // Adiciona listener para quando os serviços forem carregados
        window.addEventListener('servicosCarregados', () => {
            this.carregarServicosCliente();
        });
        
        // Adiciona listener para mudanças no localStorage
        window.addEventListener('storage', (e) => {
            if (e.key === 'servicos') {
                this.carregarServicosCliente();
            }
        });

        // Adiciona um pequeno delay para garantir que tudo está carregado
        setTimeout(() => {
            this.carregarServicosCliente();
        }, 100);
    }

    setupEventListeners() {
        // Etapa 1: Seleção de Serviço
        document.querySelectorAll('.servico-card').forEach(card => {
            card.addEventListener('click', (e) => this.selecionarServico(e));
        });

        // Etapa 3: Envio do formulário
        document.getElementById('form-dados').addEventListener('submit', (e) => {
            e.preventDefault();
            this.enviarAgendamento();
        });
    }

    carregarServicosCliente() {
        const servicosDB = JSON.parse(localStorage.getItem('servicos') || '[]');
        const servicos = document.querySelectorAll('.servico-card');
        
        // Se não houver serviços no localStorage, usa os padrões
        if (servicosDB.length === 0) {
            // Usa os serviços padrão do HTML
            return;
        }
        
        // Limpa os cards existentes primeiro
        const container = document.querySelector('.servicos');
        container.innerHTML = '';
        
        // Cria novos cards baseados nos serviços do banco de dados
        servicosDB.forEach((servico, index) => {
            const card = document.createElement('div');
            card.className = 'servico-card';
            card.dataset.servico = `servico-${servico.id}`;
            card.dataset.preco = servico.preco;
            card.dataset.tempo = servico.tempo;
            
            card.innerHTML = `
                <div class="servico-imagem-container">
                    <img src="${servico.imagem || ''}" alt="${servico.nome}" class="servico-imagem" style="${servico.imagem ? 'display: block;' : 'display: none;'}">
                </div>
                <h3>${servico.nome}</h3>
                <p class="preco">R$ ${servico.preco}</p>
                <p class="tempo">${servico.tempo} min</p>
            `;
            
            card.addEventListener('click', (e) => this.selecionarServico(e));
            container.appendChild(card);
        });
    }

    selecionarServico(e) {
        const card = e.currentTarget;
        this.agendamento.servico = card.dataset.servico;
        this.agendamento.preco = card.dataset.preco;
        this.agendamento.tempo = card.dataset.tempo;

        this.mostrarEtapaDataHorario();
    }

    mostrarEtapaDataHorario() {
        this.etapaServico.style.display = 'none';
        this.etapaDataHorario.style.display = 'block';
        this.gerarDatas();
        
        // Adiciona evento do botão voltar
        document.getElementById('btn-voltar-data').addEventListener('click', () => {
            this.etapaDataHorario.style.display = 'none';
            this.etapaServico.style.display = 'block';
        });
    }

    gerarDatas() {
        const datasContainer = document.getElementById('datas-container');
        datasContainer.innerHTML = '';

        const hoje = new Date();
        const agora = new Date();
        const horaAtual = agora.getHours();
        const minutoAtual = agora.getMinutes();

        for (let i = 0; i < 30; i++) {
            const data = new Date(hoje);
            data.setDate(hoje.getDate() + i);

            const diaSemana = data.getDay();

            // Verifica se é dia válido (terça a domingo)
            if (diaSemana >= 2 || diaSemana === 0) {
                const dataCard = document.createElement('div');
                dataCard.className = 'data-card';
                dataCard.dataset.data = data.toISOString().split('T')[0];

                const nomeDia = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][diaSemana];
                const dia = data.getDate();
                const nomeMes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][data.getMonth()];

                dataCard.innerHTML = `
                    <div class="dia-semana">${nomeDia}</div>
                    <div class="dia">${dia}</div>
                    <div class="mes">${nomeMes}</div>
                `;

                dataCard.addEventListener('click', () => {
                    document.querySelectorAll('.data-card').forEach(d => d.classList.remove('selecionado'));
                    dataCard.classList.add('selecionado');
                    this.agendamento.data = dataCard.dataset.data;
                    this.gerarHorarios(diaSemana, data);
                });

                datasContainer.appendChild(dataCard);
            }
        }
    }

    gerarHorarios(diaSemana, dataSelecionada) {
        const horariosContainer = document.getElementById('horarios-container');
        horariosContainer.innerHTML = '';

        let horaInicio, horaFim;

        if (diaSemana === 0) { // Domingo
            horaInicio = 11;
            horaFim = 16;
        } else { // Terça a Sábado
            horaInicio = 10;
            horaFim = 21;
        }

        // Se for a data de hoje, ajusta a hora inicial para não mostrar horários passados
        const hoje = new Date().toISOString().split('T')[0];
        const dataSelecionadaISO = dataSelecionada.toISOString().split('T')[0];
        const agora = new Date();
        const horaAtual = agora.getHours();
        const minutoAtual = agora.getMinutes();

        if (dataSelecionadaISO === hoje) {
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

        for (let hora = horaInicio; hora < horaFim; hora++) {
            for (let minuto = 0; minuto < 60; minuto += 20) {
                const horario = `${hora.toString().padStart(2, '0')}:${minuto.toString().padStart(2, '0')}`;

                // Verifica se já existe agendamento para este horário
                const agendamentoExiste = this.agendamentosDB.some(ag => 
                    ag.data === this.agendamento.data && ag.horario === horario
                );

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
                        document.querySelectorAll('.horario-card').forEach(h => h.classList.remove('selecionado'));
                        horarioCard.classList.add('selecionado');
                        this.agendamento.horario = horario;
                        this.mostrarEtapaDados();
                    });
                }

                horariosContainer.appendChild(horarioCard);
            }
        }
    }

    mostrarEtapaDados() {
        this.etapaDataHorario.style.display = 'none';
        this.etapaDados.style.display = 'block';
        
        // Adiciona evento do botão voltar
        document.getElementById('btn-voltar-dados').addEventListener('click', () => {
            this.etapaDados.style.display = 'none';
            this.etapaDataHorario.style.display = 'block';
        });
    }

    enviarAgendamento() {
        this.agendamento.nome = document.getElementById('nome').value;
        this.agendamento.sobrenome = document.getElementById('sobrenome').value;
        this.agendamento.telefone = document.getElementById('telefone').value;

        const servicosDB = JSON.parse(localStorage.getItem('servicos') || '[]');
        const servicoAtual = servicosDB.find(s => s.id === parseInt(this.agendamento.servico.split('-')[1]));
        const nomeServico = servicoAtual ? servicoAtual.nome : (this.agendamento.servico === 'corte-simples' ? 'Corte de Cabelo' : 'Corte Combo');
        const dataFormatada = new Date(this.agendamento.data).toLocaleDateString('pt-BR');

        const novoAgendamento = {
            id: Date.now(),
            nome: this.agendamento.nome,
            sobrenome: this.agendamento.sobrenome,
            telefone: this.agendamento.telefone,
            servicoNome: nomeServico,
            data: this.agendamento.data,
            horario: this.agendamento.horario,
            preco: this.agendamento.preco,
            tempo: this.agendamento.tempo
        };

        this.agendamentosDB.push(novoAgendamento);
        localStorage.setItem('agendamentos', JSON.stringify(this.agendamentosDB));

        // Envia para o WhatsApp do cliente
        const telefoneCliente = this.agendamento.telefone.replace(/\D/g, '');
        const numeroWhatsApp = `55${telefoneCliente}`;
        const mensagem = `Olá Fabio! Seu agendamento foi confirmado.

Serviço: ${nomeServico.toLowerCase().replace(/\s/g, '')}
Data: ${dataFormatada}
Horário: ${this.agendamento.horario}
Preço: R$ ${this.agendamento.preco}

Obrigado pela preferência! Te esperamos no dia combinado.

📋 Importante:
• Em caso de falta será cobrada multa de R$ 15 no próximo corte
• Reagendamentos somente para o próximo dia
• Tem que ser feito com 1 hora de antecedência`;

        const textoCodificado = encodeURIComponent(mensagem);
        const linkWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${textoCodificado}`;

        window.open(linkWhatsApp, '_blank');

        // Mostra resumo para o cliente
        this.mostrarResumo(nomeServico, dataFormatada);
    }

    mostrarResumo(nomeServico, dataFormatada) {
        this.etapaDados.style.display = 'none';
        this.resumo.style.display = 'block';

        document.getElementById('resumo-texto').innerHTML = `
            <strong>Serviço:</strong> ${nomeServico}<br>
            <strong>Data:</strong> ${dataFormatada}<br>
            <strong>Horário:</strong> ${this.agendamento.horario}<br>
            <strong>Valor:</strong> R$ ${this.agendamento.preco}<br><br>
            Um comprovante foi enviado para o WhatsApp do proprietário.<br>
            Você receberá uma confirmação em breve!
        `;
    }
}