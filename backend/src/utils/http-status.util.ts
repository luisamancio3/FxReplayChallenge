export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const HTTP_MESSAGES: Record<number, string> = {
  [HTTP_STATUS.BAD_REQUEST]: 'Validation failed',
  [HTTP_STATUS.NOT_FOUND]: 'Not found',
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: 'Internal server error',
};
