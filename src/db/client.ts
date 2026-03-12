import * as SQLite from 'expo-sqlite';

// Ouvre (ou crée) la base de données
const db = SQLite.openDatabaseSync('chronix.db');

export default db;