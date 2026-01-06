// Mock implementation for database functions
const pool = {
  query: jest.fn(),
};

const queryPublic = jest.fn();
const queryWithTenant = jest.fn();

module.exports = { pool, queryPublic, queryWithTenant };
