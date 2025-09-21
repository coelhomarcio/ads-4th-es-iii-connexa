// Script base para futuras funcionalidades
console.log('Connexa carregada!');
// Modal de registro e botões de autenticação
document.addEventListener('DOMContentLoaded', function () {
    // Botão Registrar abre modal
    const btnAbrirRegistro = document.getElementById('btnAbrirRegistro');
    const modalRegistro = document.getElementById('modalRegistro');
    const fecharModal = document.getElementById('fecharModal');
    if (btnAbrirRegistro && modalRegistro && fecharModal) {
        btnAbrirRegistro.addEventListener('click', () => {
            modalRegistro.style.display = 'block';
        });
        fecharModal.addEventListener('click', () => {
            modalRegistro.style.display = 'none';
        });
        window.addEventListener('click', (event) => {
            if (event.target === modalRegistro) {
                modalRegistro.style.display = 'none';
            }
        });
    }
    // Botão Entrar redireciona para /login
    const btnEntrar = document.getElementById('btnEntrar');
    if (btnEntrar) {
        btnEntrar.addEventListener('click', () => {
            window.location.href = './login';
        });
    }});
    
// Registro de Usuário
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formRegistro');
    if (!form) return;
    const btnRegistrar = document.getElementById('btnRegistrar');
    const toggleSenha = document.getElementById('toggleSenha');
    const senhaInput = document.getElementById('senha');
    const erroNome = document.getElementById('erro-nome');
    const erroEmail = document.getElementById('erro-email');
    const erroSenha = document.getElementById('erro-senha');
    const erroGeral = document.getElementById('erro-geral');
    const sucessoGeral = document.getElementById('sucesso-geral');

    // Funções de validação
    function validarNome(nome) {
        return nome.trim().length > 0;
    }
    function validarEmail(email) {
        return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
    }
    function validarSenha(senha) {
        return senha.length >= 8;
    }

    // Limpa erros ao carregar
    erroNome.textContent = '';
    erroEmail.textContent = '';
    erroSenha.textContent = '';
    erroGeral.textContent = '';
    sucessoGeral.textContent = '';
    btnRegistrar.disabled = true;

    // Validação e exibição de erro ao digitar e ao sair do campo
    function validarCampoNome() {
        erroNome.textContent = validarNome(form.nome.value) ? '' : 'Nome obrigatório.';
    }
    function validarCampoEmail() {
        erroEmail.textContent = validarEmail(form.email.value) ? '' : 'E-mail inválido.';
    }
    function validarCampoSenha() {
        erroSenha.textContent = validarSenha(form.senha.value) ? '' : 'Senha deve ter no mínimo 8 caracteres.';
    }

    function atualizarBotao() {
        const nomeValido = validarNome(form.nome.value);
        const emailValido = validarEmail(form.email.value);
        const senhaValida = validarSenha(form.senha.value);
        btnRegistrar.disabled = !(nomeValido && emailValido && senhaValida);
    }

    form.nome.addEventListener('input', function() {
        validarCampoNome();
        atualizarBotao();
    });
    form.email.addEventListener('input', function() {
        validarCampoEmail();
        atualizarBotao();
    });
    form.senha.addEventListener('input', function() {
        validarCampoSenha();
        atualizarBotao();
    });

    form.nome.addEventListener('blur', validarCampoNome);
    form.email.addEventListener('blur', validarCampoEmail);
    form.senha.addEventListener('blur', validarCampoSenha);

    // Exibir/ocultar senha
    toggleSenha.addEventListener('click', function () {
        senhaInput.type = senhaInput.type === 'password' ? 'text' : 'password';
        toggleSenha.textContent = senhaInput.type === 'password' ? '👁️' : '🙈';
    });

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        btnRegistrar.disabled = true;
        btnRegistrar.textContent = 'Registrando...';
        erroGeral.textContent = '';
        sucessoGeral.textContent = '';

        // Validação final antes do envio
        validarCampoNome();
        validarCampoEmail();
        validarCampoSenha();
        const nomeValido = validarNome(form.nome.value);
        const emailValido = validarEmail(form.email.value);
        const senhaValida = validarSenha(form.senha.value);
        if (!(nomeValido && emailValido && senhaValida)) {
            btnRegistrar.textContent = 'Registrar';
            return;
        }

        const payload = {
            nome: form.nome.value.trim(),
            email: form.email.value.trim(),
            senha: form.senha.value,
            faculdade: form.faculdade.value.trim(),
            curso: form.curso.value.trim()
        };

        try {
            const res = await fetch('http://localhost:3001/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.status === 201) {
                sucessoGeral.textContent = data.mensagem;
                setTimeout(() => {
                    modalRegistro.style.display = 'none';
                    window.location.href = './login';
                }, 1800);
            } else if (res.status === 400 && data.erro) {
                erroEmail.textContent = data.erro;
            } else if (res.status === 422 && data.erro) {
                erroGeral.textContent = data.erro;
            } else {
                erroGeral.textContent = 'Erro inesperado. Tente novamente.';
            }
        } catch (err) {
            erroGeral.textContent = 'Erro de conexão. Tente novamente.';
        }
        btnRegistrar.textContent = 'Registrar';
    });
});