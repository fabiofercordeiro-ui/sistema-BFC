export class ManualManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
    }

    carregarServicosManual() {
        const select = document.getElementById('servico-manual');
        select.innerHTML = this.adminSystem.servicosDB.map(serv => 
            `<option value="${serv.id}">${serv.nome} - R$ ${serv.preco}</option>`
        ).join('');
    }

    agendamentoManual(e) {
        const nome = document.getElementById('nome-manual').value;
        const telefone = document.getElementById('telefone-manual').value;
        const servicoId = parseInt(document.getElementById('servico-manual').value);
        const data = document.getElementById('data-manual').value;
        const horario = document.getElementById('horario-manual').value;

        const servico = this.adminSystem.servicosDB.find(s => s.id === servicoId);

        const novoAgendamento = {
            id: Date.now(),
            nome: nome,
            sobrenome: '',
            telefone: telefone,
            servicoNome: servico.nome,
            data: data,
            horario: horario,
            preco: servico.preco,
            tempo: servico.tempo
        };

        this.adminSystem.agendamentosDB.push(novoAgendamento);
        localStorage.setItem('agendamentos', JSON.stringify(this.adminSystem.agendamentosDB));

        // If this is a reschedule, delete the old appointment
        if (window.agendamentoParaExcluir) {
            this.adminSystem.agendamentosDB = this.adminSystem.agendamentosDB.filter(ag => ag.id !== window.agendamentoParaExcluir);
            localStorage.setItem('agendamentos', JSON.stringify(this.adminSystem.agendamentosDB));
            delete window.agendamentoParaExcluir;
            delete window.agendamentoParaReagendar;
        }

        // Envia comprovante para o WhatsApp do cliente
        this.enviarComprovanteCliente(nome, telefone, servico.nome, data, horario, servico.preco);

        alert('Agendamento manual realizado com sucesso!');
        e.target.reset();
        
        // Refresh the calendar view if we're in agendamentos tab
        if (this.adminSystem.calendarManager.dataSelecionada) {
            this.adminSystem.calendarManager.carregarAgendamentosPorData(this.adminSystem.calendarManager.dataSelecionada);
        }
    }

    enviarComprovanteCliente(nome, telefone, servicoNome, data, horario, preco) {
        const dataFormatada = new Date(data).toLocaleDateString('pt-BR');
        const mensagem = `Olá Fabio! Seu agendamento foi confirmado.

Serviço: ${servicoNome.toLowerCase().replace(/\s/g, '')}
Data: ${dataFormatada}
Horário: ${horario}
Preço: R$ ${preco}

Obrigado pela preferência! Te esperamos no dia combinado.

📋 Importante:
• Em caso de falta será cobrada multa de R$ 15 no próximo corte
• Reagendamentos somente para o próximo dia
• Tem que ser feito com 1 hora de antecedência`;

        // Remove caracteres não numéricos do telefone
        const telefoneLimpo = telefone.replace(/\D/g, '');
        const numeroWhatsApp = `55${telefoneLimpo}`;
        const textoCodificado = encodeURIComponent(mensagem);
        const linkWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${textoCodificado}`;

        window.open(linkWhatsApp, '_blank');
    }
}