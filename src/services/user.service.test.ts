const request = require('supertest');
const express = require('express');
const userRoutes = require('../routes/user.routes');
const { UserService } = require('./user.service');
const { queryPublic, queryWithTenant, pool } = require('../config/database');

// Mock the authentication middleware
jest.mock('../middleware/auth', () => ({
  authenticate: jest.fn((req, res, next) => {
    // The actual payload is { userId: string, tenantId: string, ... }
    req.user = { userId: 'user-id-1', tenantId: '00000000-0000-0000-0000-000000000001', role: 'user' };
    next();
  }),
  AuthRequest: require('express').Request,
}));

const app = express();
app.use(express.json());
app.use('/api/user', userRoutes);

describe('UserService API', () => {
  let userService;

  beforeAll(() => {
    userService = new UserService();

    // Mock queryPublic for database interactions
    jest.spyOn(require('../config/database'), 'queryPublic').mockImplementation(async (sql, params) => {
      const normalizedSql = sql.replace(/\s+/g, ' ').trim();
      // Mock for getUserById
      if (normalizedSql.includes('SELECT') && normalizedSql.includes('FROM users') && normalizedSql.includes('WHERE id = $1 AND tenant_id = $2')) {
        if (params[0] === 'user-id-1' && params[1] === '00000000-0000-0000-0000-000000000001') {
          return { rows: [{ id: 'user-id-1', email: 'test@example.com', name: 'Test User', phone: null, tenant_id: '00000000-0000-0000-0000-000000000001', role: 'user', status: 'active', commission_rate: 20 }] };
        }
      }
      // Mock for updateUser
      if (normalizedSql.includes('UPDATE users SET') && normalizedSql.includes('RETURNING')) {
        // Mock simples para o teste 'should update user profile'
        // Assume que o teste envia { name: 'Updated Name', phone: '123456789' }
        return { rows: [{ id: 'user-id-1', email: 'test@example.com', name: 'Updated Name', phone: '123456789', tenant_id: '00000000-0000-0000-0000-000000000001', role: 'user', status: 'active', commission_rate: 20 }] };
      }
      return { rows: [] };
    });

    jest.spyOn(require('../config/database'), 'queryWithTenant').mockImplementation(async (tenantId, sql, params) => {
      // Mock for getReferrals - The query in the service is a complex SELECT with a subquery.
      // We will mock the return value based on the simple check for 'FROM referrals r WHERE r.referrer_id = $1'
      if (sql.includes('FROM referrals r') && sql.includes('WHERE r.referrer_id = $1')) {
        if (params[0] === 'user-id-1' && tenantId === '00000000-0000-0000-0000-000000000001') {
          // Returning the raw data structure expected by the service's map function
          return { rows: [
            { referred_user_id: 'referred-user-1', status: 'converted', created_at: new Date(), converted_at: new Date(), user_status: 'active' },
            { referred_user_id: 'referred-user-2', status: 'pending', created_at: new Date(), converted_at: null, user_status: null },
          ]};
        }
      }
      return { rows: [] };
    });

    // Mock pool.query if necessary for tenant check or other global queries
    jest.spyOn(pool, 'query').mockImplementation(async (sql, params) => {
      if (sql.includes('SELECT * FROM tenants WHERE id = $1')) {
        if (params[0] === '00000000-0000-0000-0000-000000000001') {
          return { rows: [{ id: '00000000-0000-0000-0000-000000000001', name: 'Demo Tenant' }] };
        }
      }
      return { rows: [] };
    });
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('should get user profile', async () => {
    const response = await request(app)
      .get('/api/user/me')
      .set('Authorization', 'Bearer mock-jwt-token'); // Authorization is mocked by middleware

    expect(response.statusCode).toEqual(200);
    expect(response.body).toHaveProperty('id', 'user-id-1');
    expect(response.body).toHaveProperty('email', 'test@example.com');
  });

  it('should update user profile', async () => {
    const response = await request(app)
      .patch('/api/user/me')
      .set('Authorization', 'Bearer mock-jwt-token')
      .send({ name: 'Updated Name', phone: '123456789' });

    expect(response.statusCode).toEqual(200);
    expect(response.body).toHaveProperty('name', 'Updated Name');
  });

  it('should get referral network', async () => {
    const response = await request(app)
      .get('/api/user/referrals')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(response.statusCode).toEqual(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toHaveProperty('status', 'converted');
    expect(response.body[1]).toHaveProperty('status', 'pending');
  });
});
