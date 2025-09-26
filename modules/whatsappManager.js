export class WhatsAppManager {
    constructor() {
        // WhatsApp functionality will be moved here
    }

    enviarLembreteWhatsApp(telefone, nome, servico, data, horario) {
        const mensagem = `Olá ${nome}! 😊

Este é um lembrete do seu agendamento na *Barbearia Fabinho Cortes*:

📅 *Data:* ${data}
🕐 *Horário:* ${horario}
✂️ *Serviço:* ${servico}

📍 *Endereço:* Rua Viela Jatobá, nº9

Caso precise remarcar ou cancelar, entre em contato com pelo menos 2 horas de antecedência.

*Até breve!* 💈✂️`;

        // Remove caracteres não numéricos do telefone
        const telefoneLimpo = telefone.replace(/\D/g, '');
        const numeroWhatsApp = `55${telefoneLimpo}`;
        const textoCodificado = encodeURIComponent(mensagem);
        const linkWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${textoCodificado}`;

        window.open(linkWhatsApp, '_blank');
    }
}

