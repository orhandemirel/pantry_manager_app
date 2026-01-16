import * as duckdb from '@duckdb/duckdb-wasm';
import duckdb_wasm from '@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url';
import mvp_worker from '@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url';
import duckdb_eh from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url';
import eh_worker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url';

const MANUAL_BUNDLES: duckdb.DuckDBBundles = {
    mvp: {
        mainModule: duckdb_wasm,
        mainWorker: mvp_worker,
    },
    eh: {
        mainModule: duckdb_eh,
        mainWorker: eh_worker,
    },
};

export interface OfflineProduct {
    code: string;
    product_name?: string;
    brands?: string;
    categories?: string;
    image_url?: string;
    calories_100g?: number;
    proteins_100g?: number;
    fat_100g?: number;
    sugars_100g?: number;
    salt_100g?: number;
    serving_size?: string;
    serving_quantity?: string;
    calories_serving?: number;
}

class OfflineProductService {
    private db: duckdb.AsyncDuckDB | null = null;
    private conn: duckdb.AsyncDuckDBConnection | null = null;
    private isInitialized = false;
    private parquetPath = '/assets/food_app_subset.parquet';
    private tableName = 'products';

    async initialize() {
        if (this.isInitialized) return;

        try {
            // Select bundle
            const bundle = await duckdb.selectBundle(MANUAL_BUNDLES);

            // Instantiate worker
            const worker = new Worker(bundle.mainWorker!);
            const logger = new duckdb.ConsoleLogger();

            // Initialize DuckDB
            this.db = new duckdb.AsyncDuckDB(logger, worker);
            await this.db.instantiate(bundle.mainModule, bundle.pthreadWorker);

            // Connect
            this.conn = await this.db.connect();

            // Register Parquet file
            // Note: In typical web setup, we need to register the file URL
            await this.db.registerFileURL(this.parquetPath, this.parquetPath, duckdb.DuckDBDataProtocol.HTTP, false);

            // Create a view or table from the parquet file
            // We use read_parquet to directly query it, but creating a view is often nicer
            await this.conn.query(`CREATE VIEW ${this.tableName} AS SELECT * FROM read_parquet('${this.parquetPath}')`);

            this.isInitialized = true;
            console.log('DuckDB Initialized and Parquet loaded');
        } catch (error) {
            console.error('Failed to initialize DuckDB:', error);
            // Non-blocking, just offline lookup won't work
        }
    }

    async lookupProduct(barcode: string): Promise<OfflineProduct | null> {
        if (!this.isInitialized || !this.conn) {
            // Try one init attempt if not ready
            await this.initialize();
            if (!this.isInitialized || !this.conn) return null;
        }

        try {
            // Parameterized query to prevent injection (though barcode is simple)
            // Note: DuckDB WASM prepared statements can be tricky, simple string interpolation for simple keys is often used in basic examples
            // But let's try strict matching
            // The parquet schema columns need to be known. Assuming standard subset with 'code' column.

            // Check count first to avoid huge scans if possible, but for subset it's fine.
            // Using BigInt for code if it's numeric, but standard OFF is string. 
            // We cast to string to be safe.

            const query = `
                SELECT *
                FROM ${this.tableName} 
                WHERE code = '${barcode}'
                LIMIT 1
            `;

            const result = await this.conn.query(query);

            if (result.numRows > 0) {
                const row = result.get(0);
                const rowJson = row.toJSON(); // Convert to JSON object for easier access

                return {
                    code: rowJson['code']?.toString() || barcode,
                    product_name: rowJson['product_name']?.toString() || rowJson['name']?.toString(),
                    brands: rowJson['brands']?.toString() || rowJson['brand']?.toString(),
                    categories: rowJson['categories_tags']?.toString() || rowJson['categories']?.toString() || rowJson['category']?.toString(),
                    image_url: rowJson['image_url']?.toString() || rowJson['image']?.toString(),
                    // Nutrition
                    calories_100g: Number(rowJson['calories_100g']) || 0,
                    proteins_100g: Number(rowJson['proteins_100g']) || 0,
                    fat_100g: Number(rowJson['fat_100g']) || 0,
                    sugars_100g: Number(rowJson['sugars_100g']) || 0,
                    salt_100g: Number(rowJson['salt_100g']) || 0,
                    // Serving
                    serving_size: rowJson['serving_size']?.toString(),
                    serving_quantity: rowJson['serving_quantity']?.toString(),
                    calories_serving: Number(rowJson['calories_serving']) || 0
                };
            }
        } catch (e) {
            console.error(`Offline lookup failed for ${barcode}:`, e);
        }

        return null;
    }
}

export const offlineProductService = new OfflineProductService();
