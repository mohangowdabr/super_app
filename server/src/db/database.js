/**
 * Database setup and seeding for OneVest.
 *
 * This simulates data that would come from SEBI's Account Aggregator (AA)
 * framework in production. No real account credentials or bank connections
 * are used. The seed data represents a single demo investor ("Priya Sharma")
 * with holdings spread across multiple simulated sources (brokers, MF platforms,
 * bond platforms) to demonstrate unified portfolio aggregation.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'onevest.db');
const SEED_PATH = path.join(__dirname, 'seed-data.json');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initializeDatabase() {
  const database = getDb();

  // Create tables
  database.exec(`
    CREATE TABLE IF NOT EXISTS investor (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS source (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS holding (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      investor_id INTEGER NOT NULL,
      source_id TEXT NOT NULL,
      name TEXT NOT NULL,
      ticker TEXT NOT NULL,
      asset_class TEXT NOT NULL,
      quantity REAL NOT NULL,
      avg_buy_price REAL NOT NULL,
      current_price REAL NOT NULL,
      FOREIGN KEY (investor_id) REFERENCES investor(id),
      FOREIGN KEY (source_id) REFERENCES source(id)
    );
  `);

  // Check if data already seeded
  const count = database.prepare('SELECT COUNT(*) as cnt FROM holding').get();
  if (count.cnt > 0) {
    console.log('  Database already seeded with', count.cnt, 'holdings.');
    return database;
  }

  // Seed from JSON
  const seedData = JSON.parse(fs.readFileSync(SEED_PATH, 'utf-8'));

  const insertInvestor = database.prepare('INSERT INTO investor (name) VALUES (?)');
  const insertSource = database.prepare('INSERT OR IGNORE INTO source (id, name, type) VALUES (?, ?, ?)');
  const insertHolding = database.prepare(`
    INSERT INTO holding (investor_id, source_id, name, ticker, asset_class, quantity, avg_buy_price, current_price)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedAll = database.transaction(() => {
    const { lastInsertRowid: investorId } = insertInvestor.run(seedData.investor);

    for (const source of seedData.sources) {
      insertSource.run(source.id, source.name, source.type);

      for (const holding of source.holdings) {
        insertHolding.run(
          investorId,
          source.id,
          holding.name,
          holding.ticker,
          holding.assetClass,
          holding.quantity,
          holding.avgBuyPrice,
          holding.currentPrice
        );
      }
    }
  });

  seedAll();
  console.log('  Database seeded successfully with portfolio data for:', seedData.investor);
  return database;
}

function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = { getDb, initializeDatabase, closeDatabase };
