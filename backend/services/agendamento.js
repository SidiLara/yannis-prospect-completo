const db = require('./database');

class AgendamentoService {
    static criar({ titulo, descricao, data_inicio, data_fim, contato_id, status }) {
        return new Promise((resolve, reject) => {
            const statusFinal = status || 'PENDENTE';
            const sql = `INSERT INTO agendamentos (titulo, descricao, data_inicio, data_fim, contato_id, status) VALUES (?, ?, ?, ?, ?, ?)`;
            db.run(sql, [titulo, descricao, data_inicio, data_fim, contato_id, statusFinal], function (err) {
                if (err) {
                    console.error('Erro ao criar agendamento:', err.message);
                    reject(err);
                } else {
                    resolve({ id: this.lastID, titulo, descricao, data_inicio, data_fim, contato_id, status: statusFinal, concluido: 0 });
                }
            });
        });
    }

    static listar(filtros = {}) {
        return new Promise((resolve, reject) => {
            let sql = `SELECT * FROM agendamentos ORDER BY data_inicio ASC`;
            // Implementar filtros se necessário no futuro

            db.all(sql, [], (err, rows) => {
                if (err) {
                    console.error('Erro ao listar agendamentos:', err.message);
                    reject(err);
                } else {
                    // Converter booleanos (sqlite usa 0/1)
                    const agendamentos = rows.map(row => ({
                        ...row,
                        status: row.status || 'PENDENTE',
                        concluido: !!row.concluido
                    }));
                    resolve(agendamentos);
                }
            });
        });
    }

    static atualizar(id, dados) {
        return new Promise((resolve, reject) => {
            const campos = [];
            const valores = [];

            if (dados.titulo !== undefined) { campos.push('titulo = ?'); valores.push(dados.titulo); }
            if (dados.descricao !== undefined) { campos.push('descricao = ?'); valores.push(dados.descricao); }
            if (dados.data_inicio !== undefined) { campos.push('data_inicio = ?'); valores.push(dados.data_inicio); }
            if (dados.data_fim !== undefined) { campos.push('data_fim = ?'); valores.push(dados.data_fim); }
            if (dados.status !== undefined) { campos.push('status = ?'); valores.push(dados.status); }
            if (dados.concluido !== undefined) { campos.push('concluido = ?'); valores.push(dados.concluido ? 1 : 0); }

            if (campos.length === 0) return resolve(false);

            valores.push(id);
            const sql = `UPDATE agendamentos SET ${campos.join(', ')} WHERE id = ?`;

            db.run(sql, valores, function (err) {
                if (err) {
                    console.error('Erro ao atualizar agendamento:', err.message);
                    reject(err);
                } else {
                    resolve({ id, ...dados });
                }
            });
        });
    }

    static deletar(id) {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM agendamentos WHERE id = ?`;
            db.run(sql, [id], function (err) {
                if (err) {
                    console.error('Erro ao deletar agendamento:', err.message);
                    reject(err);
                } else {
                    resolve(true);
                }
            });
        });
    }
}

module.exports = AgendamentoService;
