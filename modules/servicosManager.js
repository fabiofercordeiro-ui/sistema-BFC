export class ServicosManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
        this.listaServicosElement = document.getElementById('lista-servicos');
    }

    init() {
        this.carregarServicos();
    }

    carregarServicos() {
        this.listaServicosElement.innerHTML = '';
        
        this.adminSystem.servicosDB.forEach(servico => {
            const item = document.createElement('div');
            item.className = 'item-servico';
            item.innerHTML = `
                <div>
                    <h4>${servico.nome}</h4>
                    <p><strong>Preço:</strong> R$ ${servico.preco}</p>
                    <p><strong>Tempo:</strong> ${servico.tempo} min</p>
                </div>
                <div class="acoes-servico">
                    <button class="btn-editar" onclick="window.adminSystem.servicosManager.editarServico(${servico.id})">Editar</button>
                    <button class="btn-excluir" onclick="window.adminSystem.servicosManager.excluirServico(${servico.id})">Excluir</button>
                </div>
            `;
            this.listaServicosElement.appendChild(item);
        });
    }

    adicionarServico(e) {
        e.preventDefault();
        
        // Verifica se está em modo de edição
        const form = document.getElementById('form-novo-servico');
        const submitBtn = form.querySelector('button[type="submit"]');
        
        // Se estiver editando, não adiciona novo serviço
        if (submitBtn.textContent === 'Atualizar Serviço') {
            return;
        }

        const nome = document.getElementById('nome-servico').value.trim();
        const preco = parseFloat(document.getElementById('preco-servico').value);
        const tempo = parseInt(document.getElementById('tempo-servico').value);
        
        // Validação para evitar valores NaN
        if (!nome || isNaN(preco) || isNaN(tempo)) {
            alert('Por favor, preencha todos os campos corretamente.');
            return;
        }

        const novoServico = {
            id: Date.now(),
            nome: nome,
            preco: preco,
            tempo: tempo,
            imagem: document.getElementById('imagem-servico-preview').src || null
        };

        // Verifica se já existe um serviço com esse nome
        const servicoExistente = this.adminSystem.servicosDB.find(s => 
            s.nome.toLowerCase() === nome.toLowerCase()
        );
        
        if (servicoExistente) {
            alert('Já existe um serviço com esse nome!');
            return;
        }

        this.adminSystem.servicosDB.push(novoServico);
        localStorage.setItem('servicos', JSON.stringify(this.adminSystem.servicosDB));

        // Limpa o formulário
        e.target.reset();
        document.getElementById('imagem-servico-preview').style.display = 'none';
        document.getElementById('imagem-servico-preview').src = '';
        document.getElementById('imagem-servico').value = '';
        
        this.carregarServicos();
    }

    editarServico(id) {
        const servico = this.adminSystem.servicosDB.find(s => s.id === id);
        if (!servico) return;

        // Preenche o formulário com os dados do serviço
        document.getElementById('nome-servico').value = servico.nome;
        document.getElementById('preco-servico').value = servico.preco;
        document.getElementById('tempo-servico').value = servico.tempo;
        
        // Atualiza o botão de submit
        const form = document.getElementById('form-novo-servico');
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Atualizar Serviço';
        
        // Muda o comportamento do formulário para edição
        form.onsubmit = (e) => {
            e.preventDefault();
            this.atualizarServico(id);
        };
    }

    atualizarServico(id) {
        const servico = this.adminSystem.servicosDB.find(s => s.id === id);
        if (!servico) return;

        // Atualiza os dados do serviço
        servico.nome = document.getElementById('nome-servico').value;
        servico.preco = parseFloat(document.getElementById('preco-servico').value);
        servico.tempo = parseInt(document.getElementById('tempo-servico').value);
        
        const imagemPreview = document.getElementById('imagem-servico-preview');
        if (imagemPreview.src && imagemPreview.style.display !== 'none') {
            servico.imagem = imagemPreview.src;
        }

        localStorage.setItem('servicos', JSON.stringify(this.adminSystem.servicosDB));
        
        // Restaura o formulário
        this.restaurarFormulario();
        
        // Recarrega a lista
        this.carregarServicos();
    }

    restaurarFormulario() {
        const form = document.getElementById('form-novo-servico');
        form.reset();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Adicionar Serviço';
        
        // Limpa a imagem de preview
        const imagemPreview = document.getElementById('imagem-servico-preview');
        imagemPreview.style.display = 'none';
        imagemPreview.src = '';
        
        // Limpa o input de arquivo
        document.getElementById('imagem-servico').value = '';
        
        // Restaura o comportamento original do formulário
        form.onsubmit = (e) => {
            e.preventDefault();
            this.adicionarServico(e);
        };
    }

    excluirServico(id) {
        if (confirm('Tem certeza que deseja excluir este serviço?')) {
            this.adminSystem.servicosDB = this.adminSystem.servicosDB.filter(s => s.id !== id);
            localStorage.setItem('servicos', JSON.stringify(this.adminSystem.servicosDB));
            this.carregarServicos();
        }
    }
}