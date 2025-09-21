const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const db = new sqlite3.Database('./database/connexa.db');

function isEmailValid(email) {
    // Regex simples para validação de e-mail
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
}

function isStringValid(str) {
    return typeof str === 'string' && str.trim().length > 0;
}

async function registerUser({ nome, email, senha, faculdade, curso }, db) {
    return new Promise((resolve, reject) => {
        // Validações
        if (!isStringValid(nome) || !isStringValid(email) || !isStringValid(senha)) {
            return reject({ code: 422, erro: 'Todos os campos obrigatórios devem ser preenchidos e válidos.' });
        }
        if (!isEmailValid(email)) {
            return reject({ code: 422, erro: 'E-mail inválido.' });
        }
        if (senha.length < 8) {
            return reject({ code: 422, erro: 'A senha deve conter no mínimo 8 caracteres.' });
        }
        // Verifica se o e-mail já existe
        db.get('SELECT id FROM usuarios WHERE email = ?', [email], async (err, row) => {
            if (err) return reject({ code: 500, erro: err.message });
            if (row) return reject({ code: 400, erro: 'Este e-mail já está em uso.' });
            // Criptografa a senha
            try {
                const hash = await bcrypt.hash(senha, 10);
                db.run(
                    'INSERT INTO usuarios (nome, email, senha, faculdade, curso) VALUES (?, ?, ?, ?, ?)',
                    [nome, email, hash, faculdade || null, curso || null],
                    function (err) {
                        if (err) return reject({ code: 500, erro: err.message });
                        resolve({ mensagem: 'Usuário registrado com sucesso. Redirecionando para login...' });
                    }
                );
            } catch (e) {
                reject({ code: 500, erro: 'Erro ao criptografar a senha.' });
            }
        });
    });
}

module.exports = { registerUser };
