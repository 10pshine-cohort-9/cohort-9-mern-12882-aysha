require('dotenv').config();
const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../src/app');
const { sequelize } = require('../src/config/db');

chai.use(chaiHttp);
const { expect } = chai;

describe('Notes API', () => {
  let accessToken;
  let noteId;

  const user = {
    name: 'Note Tester',
    email: `notes_${Date.now()}@example.com`,
    password: 'password123'
  };

  before(async () => {
    await sequelize.sync({ force: false });
    const res = await chai.request(app).post('/api/auth/signup').send(user);
    accessToken = res.body.data.accessToken;
  });

  it('should reject creating a note without a token', async () => {
    const res = await chai.request(app).post('/api/notes').send({ title: 'No auth' });
    expect(res).to.have.status(401);
  });

  it('should create a new note', async () => {
    const res = await chai
      .request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'My first note', content: 'Hello world', tags: 'work' });
    expect(res).to.have.status(201);
    expect(res.body.data).to.have.property('id');
    noteId = res.body.data.id;
  });

  it('should fetch the list of notes for the logged-in user', async () => {
    const res = await chai
      .request(app)
      .get('/api/notes')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res).to.have.status(200);
    expect(res.body.data).to.be.an('array');
  });

  it('should update the note', async () => {
    const res = await chai
      .request(app)
      .put(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Updated title' });
    expect(res).to.have.status(200);
    expect(res.body.data.title).to.equal('Updated title');
  });

  it('should soft delete the note (move to trash)', async () => {
    const res = await chai
      .request(app)
      .delete(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res).to.have.status(200);
  });

  it('should list the note inside trash', async () => {
    const res = await chai
      .request(app)
      .get('/api/trash')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res).to.have.status(200);
    expect(res.body.data.some((n) => n.id === noteId)).to.equal(true);
  });

  it('should restore the note from trash', async () => {
    const res = await chai
      .request(app)
      .patch(`/api/trash/${noteId}/restore`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res).to.have.status(200);
  });
});
