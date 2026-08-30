require('dotenv').config();
const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../src/app');
const { sequelize } = require('../src/config/db');

chai.use(chaiHttp);
const { expect } = chai;

describe('Auth API', () => {
  const testUser = {
    name: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'password123'
  };

  before(async () => {
    await sequelize.sync({ force: false });
  });

  it('should sign up a new user', async () => {
    const res = await chai.request(app).post('/api/auth/signup').send(testUser);
    expect(res).to.have.status(201);
    expect(res.body.success).to.equal(true);
    expect(res.body.data).to.have.property('accessToken');
  });

  it('should not sign up with an already-used email', async () => {
    const res = await chai.request(app).post('/api/auth/signup').send(testUser);
    expect(res).to.have.status(409);
  });

  it('should log in with correct credentials', async () => {
    const res = await chai
      .request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    expect(res).to.have.status(200);
    expect(res.body.data).to.have.property('accessToken');
  });

  it('should reject login with wrong password', async () => {
    const res = await chai
      .request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: 'wrongpassword' });
    expect(res).to.have.status(401);
  });

  it('should reject signup with invalid email', async () => {
    const res = await chai
      .request(app)
      .post('/api/auth/signup')
      .send({ name: 'X', email: 'not-an-email', password: '123456' });
    expect(res).to.have.status(400);
  });
});
