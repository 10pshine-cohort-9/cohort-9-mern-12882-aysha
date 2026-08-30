require('dotenv').config();
const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../src/app');
const { sequelize } = require('../src/config/db');

chai.use(chaiHttp);
const { expect } = chai;

describe('Share Note API', () => {
  let accessToken;
  let noteId;

  const user = {
    name: 'Share Tester',
    email: `share_${Date.now()}@example.com`,
    password: 'password123'
  };

  before(async () => {
    await sequelize.sync({ force: false });
    const signupRes = await chai.request(app).post('/api/auth/signup').send(user);
    accessToken = signupRes.body.data.accessToken;

    const noteRes = await chai
      .request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Shareable note', content: 'Share me' });
    noteId = noteRes.body.data.id;
  });

  it('should generate a share link with a preset duration', async () => {
    const res = await chai
      .request(app)
      .post(`/api/notes/${noteId}/share`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ permission: 'view', preset: '1day' });
    expect(res).to.have.status(200);
    expect(res.body.data).to.have.property('shareUrl');
  });

  it('should let anyone view the shared note via the public token, no auth', async () => {
    const shareRes = await chai
      .request(app)
      .post(`/api/notes/${noteId}/share`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ permission: 'view', preset: '1hr' });

    const token = shareRes.body.data.token;

    const publicRes = await chai.request(app).get(`/api/share/${token}`);
    expect(publicRes).to.have.status(200);
    expect(publicRes.body.data.title).to.equal('Shareable note');
  });

  it('should reject an invalid/revoked share token', async () => {
    const res = await chai.request(app).get('/api/share/nonexistent-token');
    expect(res).to.have.status(404);
  });

  it('should revoke the share link', async () => {
    const shareRes = await chai
      .request(app)
      .post(`/api/notes/${noteId}/share`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ permission: 'view', preset: '1hr' });
    const token = shareRes.body.data.token;

    const revokeRes = await chai
      .request(app)
      .delete(`/api/notes/${noteId}/share`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(revokeRes).to.have.status(200);

    const publicRes = await chai.request(app).get(`/api/share/${token}`);
    expect(publicRes).to.have.status(404);
  });
});
