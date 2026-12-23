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
    { name: 'Sales - Leads', description: 'Lead company management & bulk import' },
    { name: 'Sales - Enquiries', description: 'Sales enquiry management' },
    { name: 'Sales - Quotations', description: 'Sales quotation & rate lines management' },
    { name: 'Sales - Call Activities', description: 'Read-only call activity reports' },
    { name: 'Sales - Contracts', description: 'Customer & vendor contracts' },
    { name: 'Export', description: 'Export bookings, BL, AWB, consolidations, and billing' },
    { name: 'Dashboard', description: 'Operational dashboard queues' },
    { name: 'Admin', description: 'Administrative utilities & session auditing' },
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
      LeadCompanyPayload: {
        type: 'object',
        required: ['companyName'],
        properties: {
          companyName: { type: 'string', example: 'Apex Marine Exports' },
          domesticOverseas: { type: 'string', enum: ['DOMESTIC', 'OVERSEAS'], default: 'DOMESTIC' },
          city: { type: 'string', example: 'Chennai' },
          state: { type: 'string', example: 'Tamil Nadu' },
          country: { type: 'string', default: 'INDIA' },
          pinCode: { type: 'string', example: '600001' },
          address: { type: 'string' },
          website: { type: 'string' },
          prospect: { type: 'string', default: 'HOT' },
          salesContact: { type: 'string' },
          createdDate: { type: 'string', format: 'date' },
          nextFollowupDate: { type: 'string', format: 'date' },
          leadSource: { type: 'string' },
          cargoType: { type: 'string' },
          serviceType: { type: 'string' },
          applicableTo: { type: 'array', items: { type: 'string' } },
          status: { type: 'string', default: 'OPEN' },
          companyProfile: { type: 'string' },
          contacts: { type: 'array', items: { type: 'object', additionalProperties: true } },
          progressUpdates: { type: 'array', items: { type: 'object', additionalProperties: true } },
          attachments: { type: 'array', items: { type: 'object', additionalProperties: true } },
          history: { type: 'array', items: { type: 'object', additionalProperties: true } },
        },
      },
      EnquiryPayload: {
        type: 'object',
        required: ['enquiryNo', 'company', 'shipmentType'],
        properties: {
          enquiryNo: { type: 'string', example: 'ENQ-2026-001' },
          enquiryDate: { type: 'string', format: 'date' },
          cutoffDate: { type: 'string', format: 'date' },
          customerType: { type: 'string', enum: ['EXISTING COMPANY', 'LEAD COMPANY'], default: 'EXISTING COMPANY' },
          company: { type: 'string', example: 'Apex Marine Exports' },
          branch: { type: 'string' },
          contactName: { type: 'string' },
          designation: { type: 'string' },
          mobileCountryCode: { type: 'string', default: '+91' },
          mobile: { type: 'string' },
          landline: { type: 'string' },
          email: { type: 'string', format: 'email' },
          address: { type: 'string' },
          applicableTo: { type: 'array', items: { type: 'string' } },
          enquiryProspect: { type: 'string', default: 'HOT' },
          salesContact: { type: 'string' },
          status: { type: 'string', default: 'OPEN' },
          shipmentType: { type: 'string', example: 'EXP_SEA_FCL' },
          placeOfReceipt: { type: 'string' },
          originPort: { type: 'string' },
          destinationPort: { type: 'string' },
          placeOfDelivery: { type: 'string' },
          portOfDischarge: { type: 'string' },
          cargoType: { type: 'string' },
          dgCargo: { type: 'boolean', default: false },
          noOfPackages: { type: 'integer', default: 0 },
          packageType: { type: 'string' },
          shipmentTerm: { type: 'string' },
          wtUnit: { type: 'string', default: 'KGS' },
          netWt: { type: 'number', default: 0 },
          grossWt: { type: 'number', default: 0 },
          chargeWt: { type: 'number', default: 0 },
          invoiceValue: { type: 'number', default: 0 },
          invoiceCurrency: { type: 'string', default: 'USD' },
          quotationSent: { type: 'string', enum: ['YES', 'NO'], default: 'NO' },
          financialYear: { type: 'string', default: '2026-27' },
        },
      },
      QuotationPayload: {
        type: 'object',
        required: ['quotationNo', 'company', 'shipmentType', 'originPort', 'destinationPort'],
        properties: {
          quotationNo: { type: 'string', example: 'QTN-2026-001' },
          quotationDate: { type: 'string', format: 'date' },
          quotationRef: { type: 'string' },
          quotationType: { type: 'string', enum: ['NORMAL', 'DETAILED'], default: 'NORMAL' },
          customerType: { type: 'string', enum: ['EXISTING COMPANY', 'LEAD COMPANY'], default: 'EXISTING COMPANY' },
          company: { type: 'string', example: 'Apex Marine Exports' },
          branch: { type: 'string' },
          contactName: { type: 'string' },
          email: { type: 'string', format: 'email' },
          designation: { type: 'string' },
          mobileCountryCode: { type: 'string', default: '+91' },
          mobile: { type: 'string' },
          landline: { type: 'string' },
          address: { type: 'string' },
          applicableTo: { type: 'array', items: { type: 'string' } },
          salesContact: { type: 'string' },
          pricingExecutive: { type: 'string' },
          status: { type: 'string', default: 'OPEN' },
          shipmentType: { type: 'string', example: 'EXP_SEA_FCL' },
          placeOfReceipt: { type: 'string' },
          originPort: { type: 'string', example: 'INMAA' },
          destinationPort: { type: 'string', example: 'AEJEA' },
          placeOfDelivery: { type: 'string' },
          noOfPackages: { type: 'integer', default: 0 },
          packageType: { type: 'string' },
          shipmentTerm: { type: 'string' },
          cargoType: { type: 'string' },
          dgCargo: { type: 'boolean', default: false },
          wtUnit: { type: 'string', default: 'KGS' },
          netWeight: { type: 'number', default: 0 },
          grossWt: { type: 'number', default: 0 },
          chargeWt: { type: 'number', default: 0 },
          overseasAgent: { type: 'string' },
          partyRef: { type: 'string' },
          financialYear: { type: 'string', default: '2026-27' },
          chargeLines: { type: 'array', items: { type: 'object', additionalProperties: true } },
        },
      },
      ContractPayload: {
        type: 'object',
        required: ['contractRef', 'internalCompany', 'extCompany', 'fromDate', 'toDate'],
        properties: {
          transactionType: { type: 'string', enum: ['SELLING', 'BUYING'], default: 'SELLING' },
          contractRef: { type: 'string', example: 'CNT-2026-001' },
          applicableTo: { type: 'string' },
          internalCompany: { type: 'string' },
          extCompany: { type: 'string' },
          shipmentType: { type: 'string' },
          fromDate: { type: 'string', format: 'date' },
          toDate: { type: 'string', format: 'date' },
          origin: { type: 'string' },
          destination: { type: 'string' },
          status: { type: 'string', default: 'DRAFT' },
          remarks: { type: 'string' },
          notes: { type: 'string' },
          rates: { type: 'array', items: { type: 'object', additionalProperties: true } },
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
      patch: {
        tags: ['Authentication'],
        summary: 'Update current user profile (first and last name)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['firstName'],
                properties: {
                  firstName: { type: 'string', example: 'Perinba' },
                  lastName: { type: 'string', example: 'Raja' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Profile updated successfully' },
          '400': { description: 'Validation error' },
          '401': { description: 'Unauthorized' },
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
    '/sales/leads': {
      get: {
        tags: ['Sales - Leads'],
        summary: 'List lead companies with filters',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'companyName', in: 'query', schema: { type: 'string' } },
          { name: 'salesContact', in: 'query', schema: { type: 'string' } },
          { name: 'domesticOverseas', in: 'query', schema: { type: 'string', enum: ['DOMESTIC', 'OVERSEAS'] } },
          { name: 'country', in: 'query', schema: { type: 'string' } },
          { name: 'prospect', in: 'query', schema: { type: 'string' } },
          { name: 'leadSource', in: 'query', schema: { type: 'string' } },
          { name: 'statuses', in: 'query', description: 'Comma-separated statuses', schema: { type: 'string' } },
          { name: 'cargoTypes', in: 'query', description: 'Comma-separated cargo types', schema: { type: 'string' } },
          { name: 'serviceTypes', in: 'query', description: 'Comma-separated service types', schema: { type: 'string' } },
          { name: 'createdFrom', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'createdTo', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'orderByField', in: 'query', schema: { type: 'string' } },
          { name: 'orderByDir', in: 'query', schema: { type: 'string', enum: ['ASC', 'DSC'] } },
        ],
        responses: {
          '200': { description: 'Lead companies retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Sales - Leads'],
        summary: 'Create a lead company',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LeadCompanyPayload' },
            },
          },
        },
        responses: {
          '201': { description: 'Lead company created' },
          '400': { description: 'Validation error' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/sales/leads/bulk': {
      post: {
        tags: ['Sales - Leads'],
        summary: 'Bulk import lead companies (max 500)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['leads'],
                properties: {
                  leads: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/LeadCompanyPayload' },
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Lead companies imported' },
          '400': { description: 'Validation error' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/sales/leads/{id}': {
      put: {
        tags: ['Sales - Leads'],
        summary: 'Update a lead company',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LeadCompanyPayload' },
            },
          },
        },
        responses: {
          '200': { description: 'Lead company updated' },
          '404': { description: 'Lead company not found' },
        },
      },
    },
    '/sales/enquiries': {
      get: {
        tags: ['Sales - Enquiries'],
        summary: 'List enquiries with filters',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'enquiryNo', in: 'query', schema: { type: 'string' } },
          { name: 'fromDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'toDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'company', in: 'query', schema: { type: 'string' } },
          { name: 'contactName', in: 'query', schema: { type: 'string' } },
          { name: 'shipmentType', in: 'query', schema: { type: 'string' } },
          { name: 'enquiryProspect', in: 'query', schema: { type: 'string' } },
          { name: 'quotationSent', in: 'query', schema: { type: 'string', enum: ['ALL', 'YES', 'NO'] } },
          { name: 'statuses', in: 'query', schema: { type: 'string' } },
          { name: 'financialYear', in: 'query', schema: { type: 'string' } },
          { name: 'orderByField', in: 'query', schema: { type: 'string' } },
          { name: 'orderByDir', in: 'query', schema: { type: 'string', enum: ['ASC', 'DSC'] } },
        ],
        responses: {
          '200': { description: 'Enquiries retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Sales - Enquiries'],
        summary: 'Create an enquiry',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EnquiryPayload' },
            },
          },
        },
        responses: {
          '201': { description: 'Enquiry created' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/sales/enquiries/{id}': {
      put: {
        tags: ['Sales - Enquiries'],
        summary: 'Update an enquiry',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EnquiryPayload' },
            },
          },
        },
        responses: {
          '200': { description: 'Enquiry updated' },
          '404': { description: 'Enquiry not found' },
        },
      },
    },
    '/sales/quotations': {
      get: {
        tags: ['Sales - Quotations'],
        summary: 'List quotations with filters',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'quotationNo', in: 'query', schema: { type: 'string' } },
          { name: 'fromDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'toDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'quotationRef', in: 'query', schema: { type: 'string' } },
          { name: 'contactName', in: 'query', schema: { type: 'string' } },
          { name: 'shipmentType', in: 'query', schema: { type: 'string' } },
          { name: 'shipmentTerm', in: 'query', schema: { type: 'string' } },
          { name: 'statuses', in: 'query', schema: { type: 'string' } },
          { name: 'customerType', in: 'query', schema: { type: 'string' } },
          { name: 'quotationType', in: 'query', schema: { type: 'string', enum: ['NORMAL', 'DETAILED'] } },
          { name: 'financialYear', in: 'query', schema: { type: 'string' } },
          { name: 'orderByField', in: 'query', schema: { type: 'string' } },
          { name: 'orderByDir', in: 'query', schema: { type: 'string', enum: ['ASC', 'DSC'] } },
        ],
        responses: {
          '200': { description: 'Quotations retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Sales - Quotations'],
        summary: 'Create a quotation',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/QuotationPayload' },
            },
          },
        },
        responses: {
          '201': { description: 'Quotation created' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/sales/quotations/{id}': {
      put: {
        tags: ['Sales - Quotations'],
        summary: 'Update a quotation',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/QuotationPayload' },
            },
          },
        },
        responses: {
          '200': { description: 'Quotation updated' },
          '404': { description: 'Quotation not found' },
        },
      },
    },
    '/sales/quotations/{id}/status': {
      patch: {
        tags: ['Sales - Quotations'],
        summary: 'Update quotation status (e.g. APPROVED, FINALIZED)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', example: 'APPROVED' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Quotation status updated' },
          '404': { description: 'Quotation not found' },
        },
      },
    },
    '/sales/call-activities': {
      get: {
        tags: ['Sales - Call Activities'],
        summary: 'List call activity report records',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'modules', in: 'query', description: 'Comma-separated module names', schema: { type: 'string' } },
          { name: 'fromDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'toDate', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: {
          '200': { description: 'Call activities retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/sales/contracts': {
      get: {
        tags: ['Sales - Contracts'],
        summary: 'List contracts with filters',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'transactionType', in: 'query', schema: { type: 'string', enum: ['SELLING', 'BUYING'] } },
          { name: 'contractRef', in: 'query', schema: { type: 'string' } },
          { name: 'applicableTo', in: 'query', schema: { type: 'string' } },
          { name: 'extCompany', in: 'query', schema: { type: 'string' } },
          { name: 'statuses', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Contracts retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Sales - Contracts'],
        summary: 'Create a contract',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ContractPayload' },
            },
          },
        },
        responses: {
          '201': { description: 'Contract created' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/sales/contracts/{id}': {
      put: {
        tags: ['Sales - Contracts'],
        summary: 'Update a contract',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ContractPayload' },
            },
          },
        },
        responses: {
          '200': { description: 'Contract updated' },
          '404': { description: 'Contract not found' },
        },
      },
    },
    '/sales/quick-search': {
      get: {
        tags: ['Sales - Leads'],
        summary: 'Global quick search across Leads, Enquiries, Quotations, and Contracts',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string', example: 'HRLASER' } },
          { name: 'searchBy', in: 'query', schema: { type: 'string', example: 'Lead Company (Sales)' } },
          { name: 'financialYear', in: 'query', schema: { type: 'string', example: '2026-27' } },
        ],
        responses: {
          '200': { description: 'Quick search results retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/dashboard/queues/sales': {
      get: {
        tags: ['Dashboard'],
        summary: 'Batch fetch all 8 sales dashboard queues in a single request',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'financialYear', in: 'query', schema: { type: 'string', example: '2026-27' } },
        ],
        responses: {
          '200': { description: 'All sales dashboard queues retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/dashboard/queues/sales/{queueKey}': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get rows for a specific sales dashboard queue',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'queueKey',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              example: 'UPCOMING_FOLLOWUPS',
            },
          },
          { name: 'financialYear', in: 'query', schema: { type: 'string', example: '2026-27' } },
        ],
        responses: {
          '200': { description: 'Dashboard sales queue retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/dashboard/queues/{rest}': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get rows for operations or accounts dashboard queues',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'rest',
            in: 'path',
            required: true,
            description: 'Queue path segment (e.g., operations/export/EXP_SEA_FCL/BOOKING_PENDING_CONFIRMATION)',
            schema: { type: 'string' },
          },
          { name: 'financialYear', in: 'query', schema: { type: 'string', example: '2026-27' } },
        ],
        responses: {
          '200': { description: 'Dashboard queue retrieved' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/admin/createModuleSessionAudit': {
      post: {
        tags: ['Admin'],
        summary: 'Record module tab open audit event',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  moduleKey: { type: 'string', example: 'LEAD_COMPANY' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Module session audited' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/export/bookings': {
      get: {
        tags: ['Export'],
        summary: 'List export bookings',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Export bookings retrieved' } },
      },
      post: {
        tags: ['Export'],
        summary: 'Create export booking',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Export booking created' } },
      },
    },
    '/export/bookings/{id}': {
      get: {
        tags: ['Export'],
        summary: 'Get export booking by ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Export booking retrieved' } },
      },
      put: {
        tags: ['Export'],
        summary: 'Update export booking',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Export booking updated' } },
      },
    },
    '/export/bookings/{id}/clone': {
      post: {
        tags: ['Export'],
        summary: 'Clone export booking',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '201': { description: 'Export booking cloned' } },
      },
    },
    '/export/bls': {
      get: {
        tags: ['Export'],
        summary: 'List export Bills of Lading',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Export BLs retrieved' } },
      },
      post: {
        tags: ['Export'],
        summary: 'Create export Bill of Lading',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Export BL created' } },
      },
    },
    '/export/bls/{id}/unlock': {
      patch: {
        tags: ['Export'],
        summary: 'Toggle export BL unlock status',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Export BL lock status updated' } },
      },
    },
    '/export/awbs': {
      get: {
        tags: ['Export'],
        summary: 'List export Airway Bills',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Export AWBs retrieved' } },
      },
      post: {
        tags: ['Export'],
        summary: 'Create export Airway Bill',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Export AWB created' } },
      },
    },
    '/export/consolidations': {
      get: {
        tags: ['Export'],
        summary: 'List export consolidations',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Export consolidations retrieved' } },
      },
      post: {
        tags: ['Export'],
        summary: 'Create master consolidation from selected bookings',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Master consolidation created' } },
      },
    },
    '/export/bills': {
      get: {
        tags: ['Export'],
        summary: 'List export bills',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Export bills retrieved' } },
      },
      post: {
        tags: ['Export'],
        summary: 'Create export bill',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Export bill created' } },
      },
    },
    '/export/bills/{id}/unlock': {
      patch: {
        tags: ['Export'],
        summary: 'Toggle export bill unlock status',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Export bill lock status updated' } },
      },
    },
  },
} as const;
