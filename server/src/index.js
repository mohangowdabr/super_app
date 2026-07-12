require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase, closeDatabase } = require('./db/database');

const portfolioRoutes = require('./routes/portfolio');
const alertsRoutes = require('./routes/alerts');
const chatRoutes = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database and seed data
console.log('\n🏦 OneVest Server Starting...');
console.log('  Initializing database...');
initializeDatabase();

// API Routes
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static client build in production
const clientBuildPath = path.join(__dirname, '../../client/dist');
app.use(express.static(clientBuildPath));

// SPA catch-all — serve index.html for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`  ✅ Server running on http://localhost:${PORT}`);
  console.log(`  📊 Portfolio API: http://localhost:${PORT}/api/portfolio`);
  console.log(`  ⚠️  Alerts API:   http://localhost:${PORT}/api/alerts`);
  console.log(`  🤖 Chat API:     http://localhost:${PORT}/api/chat`);
  console.log(`  🔑 Claude API:   ${process.env.ANTHROPIC_API_KEY ? 'Configured ✓' : 'NOT configured (set ANTHROPIC_API_KEY in .env)'}\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n  Shutting down...');
  closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDatabase();
  process.exit(0);
});
