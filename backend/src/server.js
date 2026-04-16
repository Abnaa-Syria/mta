const app = require('./app');
const config = require('./config');
const prisma = require('./config/prisma');

const PORT = config.port;

async function startServer() {
  try {
    // Test DB connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    app.listen(PORT, () => {
      console.log(`\n🚀 MTA Server is running on port ${PORT}`);
      console.log(`📝 API Docs: http://localhost:${PORT}/api-docs`);
      console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
      console.log(`🔧 Environment: ${config.nodeEnv}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

