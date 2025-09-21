const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3001;
const path = require('path');
const { registerUser } = require('./users');

app.use(cors());
app.use(express.json());

// Inicializa o banco de dados SQLite
const db = new sqlite3.Database(path.join(__dirname, '../database/connexa.db'), (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
    }
});

// Criação da tabela de grupos de estudo
db.run(`CREATE TABLE IF NOT EXISTS grupos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    descricao TEXT,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
)`);
    // Criação da tabela de usuários
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL,
        faculdade TEXT,
        curso TEXT,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
// Endpoint de registro de usuário
app.post('/api/users/register', async (req, res) => {
    try {
        // Corrige nome da tabela para 'usuarios' no users.js se necessário
        const result = await registerUser(req.body, db);
        res.status(201).json(result);
    } catch (err) {
        res.status(err.code || 500).json({ erro: err.erro || 'Erro interno.' });
    }
});

// Rotas básicas
app.get('/', (req, res) => {
    res.json({ mensagem: 'API Connexa rodando!' });
});

// Exemplo de rota para listar grupos
app.get('/grupos', (req, res) => {
    db.all('SELECT * FROM grupos', [], (err, rows) => {
        if (err) {
            res.status(500).json({ erro: err.message });
        } else {
            res.json(rows);
        }
    });
});

// Exemplo de rota para criar grupo
app.post('/grupos', (req, res) => {
    const { nome, descricao } = req.body;
    db.run('INSERT INTO grupos (nome, descricao) VALUES (?, ?)', [nome, descricao], function(err) {
        if (err) {
            res.status(500).json({ erro: err.message });
        } else {
            res.status(201).json({ id: this.lastID, nome, descricao });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
