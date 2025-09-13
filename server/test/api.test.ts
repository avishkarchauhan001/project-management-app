/// <reference types="jest" />

const supertest = require('supertest');
const app = require('../src/app'); // Now imports the raw app
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

describe('Project Management API Integration Tests', () => {
  let token: string;
  let teamId: string;
  let projectId: string;
  let taskId: string;

  const uniqueEmail = `testuser${Date.now()}@example.com`;

  it('should register a new user', async () => {
    const res = await supertest(app)
      .post('/api/auth/register')
      .send({ email: uniqueEmail, password: 'testpass123', firstName: 'Test', lastName: 'User' });
    expect(res.status).toBe(201);
  });

  it('should login and get JWT token', async () => {
    const res = await supertest(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: 'testpass123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  it('should create a team', async () => {
    const res = await supertest(app)
      .post('/api/teams/create')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Team' });
    expect(res.status).toBe(201);
    teamId = res.body.data.id;
  });

  it('should create a project', async () => {
    const res = await supertest(app)
      .post('/api/projects/create')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Project', teamId });
    expect(res.status).toBe(201);
    projectId = res.body.data.id;
  });

  it('should create a task', async () => {
    const res = await supertest(app)
      .post('/api/tasks/create')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test Task', projectId, dueDate: '2025-09-30' });
    expect(res.status).toBe(201);
    taskId = res.body.data.id;
  });

  it('should update the task', async () => {
    const res = await supertest(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'IN_PROGRESS' });
    expect(res.status).toBe(200);
  });

  it('should delete the task', async () => {
    const res = await supertest(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});

// Cleanup Prisma
afterAll(async () => {
  await prisma.$disconnect();
});
