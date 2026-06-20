const request = require('supertest');
const app = require('../server');
const { getPool, dbPromise } = require('../config/db');

describe('Task Endpoints', () => {
  let pool;
  let authToken;
  let createdTaskId;
  const uniqueId = Date.now();
  const testUser = {
    username: `taskuser_${uniqueId}`,
    email: `task_${uniqueId}@example.com`,
    password: 'password123',
  };

  beforeAll(async () => {
    await dbPromise;
    pool = getPool();

    // Register and login to get JWT
    await request(app)
      .post('/api/auth/register')
      .send(testUser);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: testUser.email,
        password: testUser.password,
      });

    authToken = loginRes.body.token;
  });

  afterAll(async () => {
    if (pool) {
      await pool.end();
    }
  });

  it('should prevent unauthorized users from creating tasks', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Unauthorized Task',
        description: 'This is an unauthorized task description with more than 20 characters',
        status: 'Pending',
      });

    expect(res.statusCode).toEqual(401);
  });

  it('should create a task successfully with authentication', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Authorized Task Title',
        description: 'This is a valid task description that is longer than twenty characters.',
        status: 'Pending',
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('task');
    expect(res.body.task.title).toEqual('Authorized Task Title');
    createdTaskId = res.body.task.id;
  });

  it('should fail task creation if description is less than 20 characters', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Short Desc Task',
        description: 'Too short',
        status: 'Pending',
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should fetch tasks list with pagination and search parameters', async () => {
    const res = await request(app)
      .get('/api/tasks?search=Authorized&status=Pending&page=1&limit=5')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('tasks');
    expect(res.body.tasks.length).toBeGreaterThan(0);
    expect(res.body).toHaveProperty('pagination');
    expect(res.body.pagination.currentPage).toEqual(1);
  });

  it('should get statistics for the user tasks', async () => {
    const res = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('pending');
    expect(res.body.total).toBe(1);
    expect(res.body.pending).toBe(1);
  });

  it('should update task status successfully', async () => {
    const res = await request(app)
      .put(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        status: 'Completed',
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.task.status).toEqual('Completed');
  });

  it('should delete task successfully', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toContain('deleted successfully');
  });
});
