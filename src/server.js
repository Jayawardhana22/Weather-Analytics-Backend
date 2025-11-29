require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

// Validate required environment variables
const requiredEnvVars = ['OPENWEATHER_API_KEY', 'AUTH0_DOMAIN', 'AUTH0_AUDIENCE'];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error('[ERROR] Missing required environment variables:');
  missingEnvVars.forEach(varName => console.error(`  - ${varName}`));
  console.error('\nPlease check your .env file');
  process.exit(1);
}

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🌤️  Weather Analytics API Server');
  console.log('='.repeat(50));
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔐 Auth0 Domain: ${process.env.AUTH0_DOMAIN}`);
  console.log(`⏰ Cache TTL: ${process.env.CACHE_TTL || 300} seconds`);
  console.log('='.repeat(50));
  console.log(`\n✅ Server ready at http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📈 Cache stats: http://localhost:${PORT}/api/cache/stats\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n[SERVER] SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n[SERVER] SIGINT signal received: closing HTTP server');
  process.exit(0);
});