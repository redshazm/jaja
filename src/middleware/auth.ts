// Mock implementation for authentication middleware
const authenticate = (req, res, next) => {
  // In a real application, this would validate a JWT token and extract user info
  // For testing purposes, we'll mock a user
  req.user = {
    userId: 'user-id-1',
    tenantId: '00000000-0000-0000-0000-000000000001',
    role: 'user',
  };
  next();
};

module.exports = { authenticate };
