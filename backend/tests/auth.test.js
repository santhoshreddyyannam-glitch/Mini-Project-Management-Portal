const request = require('supertest');
const app = require('../server');
const { getPool, dbPromise } = require('../config/db');

describe('Authentication Endpoints', () => {
  let pool;
  const uniqueId = Date.now();
  const testUser = {
    username: `testuser_${uniqueId}`,
    email: `test_${uniqueId}@example.com`,
    password: 'password123',
  };

  beforeAll(async () => {
    // Wait for DB initialization to complete
    await dbPromise;
    pool = getPool();
    // Truncate users table (cascade will clear tasks too)
    // Wrap in set foreign_key_checks=0 to safely clear
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE users');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');
  });

  afterAll(async () => {
    // Close the DB connection pool so Jest can exit cleanly
    if (pool) {
      await pool.end();
    }
  });

  it('should register a new user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('user');
    expect(res.body.user.username).toEqual(testUser.username);
    expect(res.body.user.email).toEqual(testUser.email);
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('should fail registration if username already exists', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: testUser.username,
        email: `different_${uniqueId}@example.com`,
        password: 'password123',
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should login user successfully and return JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: testUser.email,
        password: testUser.password,
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
    expect(res.body.user.email).toEqual(testUser.email);
  });

  it('should fail login with invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: testUser.email,
        password: 'wrongpassword',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error');
  });
});
