import swaggerJsdoc from 'swagger-jsdoc';

const swaggerDefinition: swaggerJsdoc.SwaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'FX Replay - Trade Order API',
    version: '1.0.0',
    description: 'REST API for managing trade orders in the FX Replay trading dashboard',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  components: {
    schemas: {
      ESide: {
        type: 'string',
        enum: ['buy', 'sell'],
      },
      EType: {
        type: 'string',
        enum: ['limit', 'market', 'stop'],
      },
      EStatus: {
        type: 'string',
        enum: ['open', 'cancelled', 'executed'],
      },
      TradeOrder: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'abc123' },
          side: { $ref: '#/components/schemas/ESide' },
          type: { $ref: '#/components/schemas/EType' },
          amount: { type: 'number', example: 1000 },
          price: { type: 'number', example: 1.2345 },
          status: { $ref: '#/components/schemas/EStatus' },
          pair: { type: 'string', example: 'BTCUSD', description: 'Valid pairs: BTCUSD, EURUSD, ETHUSD' },
          category: { type: 'string', example: 'SELL ORDER' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateTradeOrderRequest: {
        type: 'object',
        required: ['side', 'type', 'amount', 'price', 'pair'],
        properties: {
          side: { $ref: '#/components/schemas/ESide' },
          type: { $ref: '#/components/schemas/EType' },
          amount: { type: 'number', example: 1000 },
          price: { type: 'number', example: 1.2345 },
          pair: { type: 'string', example: 'BTCUSD', description: 'Valid pairs: BTCUSD, EURUSD, ETHUSD' },
          status: { $ref: '#/components/schemas/EStatus' },
        },
      },
      UpdateTradeOrderRequest: {
        type: 'object',
        properties: {
          side: { $ref: '#/components/schemas/ESide' },
          type: { $ref: '#/components/schemas/EType' },
          amount: { type: 'number', example: 1000 },
          price: { type: 'number', example: 1.2345 },
          pair: { type: 'string', example: 'BTCUSD', description: 'Valid pairs: BTCUSD, EURUSD, ETHUSD' },
          status: { $ref: '#/components/schemas/EStatus' },
        },
      },
      PaginatedTradeOrderResponse: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/TradeOrder' },
          },
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 50 },
          totalPages: { type: 'integer', example: 5 },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Validation failed' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'amount' },
                message: { type: 'string', example: 'Amount must be a positive number' },
              },
            },
          },
        },
      },
    },
  },
};

const options: swaggerJsdoc.Options = {
  swaggerDefinition,
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
