process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.API_PREFIX = '/api/v1';
process.env.DATABASE_URL =
  'postgresql://postgres:password@localhost:5432/synt_shipping?schema=public';
process.env.JWT_ACCESS_SECRET =
  'test-access-secret-at-least-32-characters-long-12345';
process.env.JWT_REFRESH_SECRET =
  'test-refresh-secret-at-least-32-characters-long-67890';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.SMTP_HOST = '';
