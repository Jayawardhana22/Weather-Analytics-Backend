module.exports = {
  CACHE_TTL: 300, // 5 minutes in seconds
  API_TIMEOUT: 5000, // 5 seconds
  MAX_CITIES: 100,
  MIN_COMFORT_SCORE: 0,
  MAX_COMFORT_SCORE: 100,
  
  COMFORT_LEVELS: {
    EXCELLENT: { min: 80, label: 'Excellent' },
    GOOD: { min: 65, label: 'Good' },
    MODERATE: { min: 50, label: 'Moderate' },
    POOR: { min: 35, label: 'Poor' },
    VERY_POOR: { min: 0, label: 'Very Poor' }
  },

  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_ERROR: 500,
    BAD_GATEWAY: 502
  }
};