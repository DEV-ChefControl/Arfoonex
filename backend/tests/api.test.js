// Testes básicos para a API
const request = require('supertest');
const app = require('../src/server');

describe('API Tests', () => {
  describe('GET /', () => {
    it('deve retornar mensagem de boas-vindas', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('GET /health', () => {
    it('deve retornar status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });
});
