import { env } from './env';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'SYNT SHIPPING API',
    version: '1.0.0',
    description:
      'REST API documentation for the SYNT SHIPPING logistics and shipping management platform.',
  },
  servers: [
    {
      url: env.API_PREFIX,
      description: 'Active API Base Path',
    },
  ],
  tags: [
    { name: 'System', description: 'Health and service status' },
    { name: 'Public', description: 'Public white-label tenant configuration' },
    {
      name: 'Authentication',
      description: 'Login, JWT refresh rotation, session profile, and password reset',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      UserRole: {
        type: 'string',
        enum: ['ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER'],
      },
      PublicUser: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Perinba Raja' },
          email: { type: 'string', format: 'email', example: 'perinbaraja23@gmail.com' },
          role: { $ref: '#/components/schemas/UserRole' },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthSessionData: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/PublicUser' },
          accessToken: { type: 'string' },
        },
      },
      ApiErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          code: { type: 'string', example: 'INVALID_CREDENTIALS' },
          errors: {
            type: 'object',
            additionalProperties: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'API health check',
        responses: {
          '200': {
            description: 'Service is healthy',
          },
        },
      },
    },
    '/public/tenant-config': {
      get: {
        tags: ['Public'],
        summary: 'Get white-label tenant branding config by domain',
        parameters: [
          {
            name: 'domain',
            in: 'query',
            required: false,
            schema: { type: 'string', example: 'acme.localhost' },
            description: 'Tenant domain/hostname (falls back to req.hostname)',
          },
        ],
        responses: {
          '200': {
            description: 'Tenant branding config',
          },
          '404': {
            description: 'Tenant not found for domain',
          },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Sign in with email and password',
        description:
          'Validates credentials, returns a short-lived JWT access token, and sets an HttpOnly refresh cookie (`synt_refresh_token`).',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    example: 'perinbaraja23@gmail.com',
                  },
                  password: {
                    type: 'string',
                    format: 'password',
                    example: 'ChangeMe123!',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Authenticated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { $ref: '#/components/schemas/AuthSessionData' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiErrorResponse' },
              },
            },
          },
          '401': {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiErrorResponse' },
              },
            },
          },
          '403': {
            description: 'Inactive account',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiErrorResponse' },
              },
            },
          },
          '429': {
            description: 'Too many login attempts',
          },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Authentication'],
        summary: 'Rotate refresh cookie and issue a new access token',
        responses: {
          '200': {
            description: 'Session refreshed',
          },
          '401': {
            description: 'Missing, expired, or revoked refresh cookie',
          },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Authentication'],
        summary: 'Revoke refresh token and clear session cookie',
        responses: {
          '200': {
            description: 'Signed out successfully',
          },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Authenticated user profile',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/PublicUser' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Missing or invalid Bearer token',
          },
        },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Request password reset email',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    example: 'perinbaraja23@gmail.com',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset instructions dispatched if account exists',
          },
          '429': {
            description: 'Rate limit exceeded',
          },
        },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Reset password using a valid reset token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token', 'password'],
                properties: {
                  token: { type: 'string' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset successfully',
          },
          '400': {
            description: 'Invalid or expired reset token',
          },
        },
      },
    },
  },
} as const;
