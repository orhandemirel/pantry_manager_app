
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';

export class DatabaseService {
    private sqlite: SQLiteConnection;
    private dbName: string = 'sentinel_pantry.db';
    private db: SQLiteDBConnection | null = null;
    private isInitialized: boolean = false;

    constructor() {
        this.sqlite = new SQLiteConnection(CapacitorSQLite);
    }

    async initializePlugin(): Promise<void> {
        if (this.isInitialized) return;

        if (Capacitor.getPlatform() === 'web') {
            const jeepSqlite = document.createElement('jeep-sqlite');
            jeepSqlite.setAttribute('autoSave', 'true');
            jeepSqlite.setAttribute('wasmPath', '/assets');
            document.body.appendChild(jeepSqlite);
            await customElements.whenDefined('jeep-sqlite');
            await this.sqlite.initWebStore();
        }

        try {
            this.db = await this.sqlite.createConnection(
                this.dbName,
                false,
                'no-encryption',
                1,
                false
            );

            await this.db.open();

            const schema = `
        CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                external_id TEXT UNIQUE,
                name TEXT NOT NULL,
                brand TEXT,
                category TEXT,
                default_unit TEXT,
                image_url TEXT,
                calories_100g REAL,
                proteins_100g REAL,
                fat_100g REAL,
                sugars_100g REAL,
                salt_100g REAL,
                serving_size TEXT,
                serving_quantity TEXT,
                calories_serving REAL
            );
        
        CREATE TABLE IF NOT EXISTS locations(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT
            );
        
        CREATE TABLE IF NOT EXISTS lots(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                location_id INTEGER,
                quantity REAL NOT NULL,
                expiration_date TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(product_id) REFERENCES products(id),
                FOREIGN KEY(location_id) REFERENCES locations(id)
            );
            `;

            await this.db.execute(schema);

            // Simple migration: Check for new columns and add if missing (idempotent)
            // This is a naive migration for dev. In prod, use a versioned migration system.
            try {
                await this.db.execute(`
                    ALTER TABLE products ADD COLUMN calories_100g REAL;
                    ALTER TABLE products ADD COLUMN proteins_100g REAL;
                    ALTER TABLE products ADD COLUMN fat_100g REAL;
                    ALTER TABLE products ADD COLUMN sugars_100g REAL;
                    ALTER TABLE products ADD COLUMN salt_100g REAL;
                    ALTER TABLE products ADD COLUMN serving_size TEXT;
                    ALTER TABLE products ADD COLUMN serving_quantity TEXT;
                    ALTER TABLE products ADD COLUMN calories_serving REAL;
            `);
            } catch (e) {
                // Ignore "duplicate column name" errors
            }

            // Seed some locations if empty
            const locCheck = await this.db.query('SELECT count(*) as count FROM locations');
            if (locCheck.values && locCheck.values[0].count === 0) {
                await this.db.execute(`
           INSERT INTO locations(name, description) VALUES
                ('Pantry', 'Main kitchen pantry'),
                ('Basement', 'Long term cold storage'),
                ('Garage', 'Backup overflow')
                    `);
            }

            this.isInitialized = true;
            console.log('Database initialized successfully');

        } catch (err) {
            console.error('Error initializing database', err);
            throw err;
        }
    }

    async getDb(): Promise<SQLiteDBConnection> {
        if (!this.isInitialized || !this.db) {
            await this.initializePlugin();
        }
        if (!this.db) {
            throw new Error('Database not initialized');
        }
        return this.db;
    }
}

export const databaseService = new DatabaseService();
