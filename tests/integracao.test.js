const request = require('supertest');
const app = require('../scr/app.js');
const db = require('../scr/database.js');

process.env.NODE_ENV = 'test';

describe('API de alunos', ()=>{
    beforeAll((done) => {
    db.run(`
        CREATE TABLE IF NOT EXISTS alunos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT,
            matricula TEXT UNIQUE
        )
    `, done);
    });
    beforeEach((done)=>{
        db.run('DELETE FROM alunos',done);
    });
    afterAll(async ()=>{
        await db.close();
    });
    describe('Rota POST /alunos : status 201', ()=>{
        it('Adiciona um aluno no banco e retorna status 201', async ()=>{
            const resposta = await request(app).post('/alunos').send({nome: 'Wemerson',matricula:1});

            expect(resposta.status).toBe(201);
            expect(resposta.body).toHaveProperty('id');

            db.get('SELECT * FROM alunos WHERE matricula = ?',[1],(err, alunoNoBanco)=>{
                if(err){
                    done(err);
                    return;
                }
                expect(alunoNoBanco).toBeDefined();
                expect(alunoNoBanco.nome).toBe('Wemerson');
                expect(alunoNoBanco.matricula).toBe('1');
            });
            
        });
    });
    describe('Rota POST /alunos : status 400', ()=>{
        it('Adiciona um aluno no banco e retorna status 201', async ()=>{
            const resposta = await request(app).post('/alunos').send({nome: 'wemerson',matricula:''});

            expect(resposta.status).toBe(400);
            expect(resposta.body.erro).toBe("Dados incompletos");

            
        });
    });
    describe('Rota POST /alunos : status 409', ()=>{
        it('Adiciona um aluno no banco e retorna status 201', async ()=>{
            const resposta = await request(app).post('/alunos').send({nome: 'Maria',matricula:'2026123'});

            const resposta2 = await request(app).post('/alunos').send({nome:'João',matricula:'2026123'});

            expect(resposta2.status).toBe(409);
            expect(resposta2.body.erro).toBe("Matricula já existe");

        });
    });
});