const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Caminho para o arquivo do banco de dados
const dbPath = path.resolve(__dirname, '../../database.sqlite');

// Verifica se o diretório existe (deve ser a raiz ou backend/)
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

console.log(`Conectando ao banco de dados SQLite em: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
    }
});

// Inicializar tabelas
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS agendamentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        descricao TEXT,
        data_inicio TEXT NOT NULL,
        data_fim TEXT,
        contato_id TEXT,
        concluido INTEGER DEFAULT 0,
        criado_em TEXT DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Erro ao criar tabela agendamentos:', err.message);
        } else {
            console.log('Tabela agendamentos verificada/criada com sucesso.');
            // Migrações manuais
            db.run(`ALTER TABLE agendamentos ADD COLUMN data_fim TEXT`, () => { });
            db.run(`ALTER TABLE agendamentos ADD COLUMN status TEXT DEFAULT 'PENDENTE'`, () => { });
            db.run(`ALTER TABLE agendamentos ADD COLUMN notificado INTEGER DEFAULT 0`, () => { });
        }
    });
});

module.exports = db;
