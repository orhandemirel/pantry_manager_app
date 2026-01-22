import { defineStore } from 'pinia';
import { databaseService } from '@/services/DatabaseService';
import { openFoodFactsService, type OpenFoodFactsProduct } from '@/services/OpenFoodFactsService';
import { offlineProductService } from '@/services/OfflineProductService';

export interface Product {
    id?: number;
    external_id?: string;
    name: string;
    brand?: string;
    category?: string;
    default_unit?: string;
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

export interface Lot {
    id?: number;
    product_id: number;
    location_id?: number;
    quantity: number;
    expiration_date?: string;
    created_at?: string;
}

export interface Location {
    id?: number;
    name: string;
    description?: string;
}

export const useInventoryStore = defineStore('inventory', {
    state: () => ({
        products: [] as Product[],
        lots: [] as Lot[],
        locations: [] as Location[],
        loading: false,
        error: null as string | null,
    }),

    getters: {
        totalItems: (state) => state.lots.reduce((acc, lot) => acc + lot.quantity, 0),
        expiringSoon: (state) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Normalize to midnight

            const threshold = new Date(today);
            threshold.setDate(threshold.getDate() + 30); // 30 days from now

            return state.lots.filter(lot => {
                if (!lot.expiration_date) return false;

                // Parse expiration date (assuming 'YYYY-MM-DD' or ISO string)
                // We create a date object and normalize it to midnight to avoid timezone/time-of-day offsets
                const exp = new Date(lot.expiration_date);
                exp.setHours(0, 0, 0, 0);

                // Logic:
                // Expired: exp < today
                // Expiring: exp >= today AND exp <= threshold

                return exp.getTime() >= today.getTime() && exp.getTime() <= threshold.getTime();
            }).length;
        },
        expiredCount: (state): number => {
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Normalize to midnight

            return state.lots.filter(lot => {
                if (!lot.expiration_date) return false;
                const exp = new Date(lot.expiration_date);
                exp.setHours(0, 0, 0, 0);

                return exp.getTime() < today.getTime();
            }).length;
        }
    },

    actions: {
        async initialize() {
            this.loading = true;
            try {
                await databaseService.initializePlugin();
                await this.loadData();
            } catch (e: any) {
                console.error('Failed to initialize inventory store', e);
                this.error = e.message;
            } finally {
                this.loading = false;
            }
        },

        async loadData() {
            const db = await databaseService.getDb();

            const productsRes = await db.query('SELECT * FROM products');
            this.products = productsRes.values || [];

            const lotsRes = await db.query('SELECT * FROM lots');
            this.lots = lotsRes.values || [];

            const locRes = await db.query('SELECT * FROM locations');
            this.locations = locRes.values || [];
        },

        async lookupProduct(barcode: string): Promise<Product | OpenFoodFactsProduct | null> {
            // Check local first
            const existing = this.products.find(p => p.external_id === barcode);
            if (existing) return existing;

            // Check Offline Parquet (DuckDB)
            console.log('Checking offline database...');
            const offline = await offlineProductService.lookupProduct(barcode);
            if (offline) {
                console.log('Found in offline database:', offline);
                // Convert to common format (shim)
                return {
                    code: offline.code,
                    product_name: offline.product_name,
                    brand: offline.brands,
                    categories: offline.categories,
                    image_url: offline.image_url,
                    calories_100g: offline.calories_100g,
                    proteins_100g: offline.proteins_100g,
                    fat_100g: offline.fat_100g,
                    sugars_100g: offline.sugars_100g,
                    salt_100g: offline.salt_100g,
                    serving_size: offline.serving_size,
                    serving_quantity: offline.serving_quantity,
                    calories_serving: offline.calories_serving
                } as any;
            }

            // Check remote
            console.log('Checking online API...');
            const remoteRequest = await openFoodFactsService.getProductByBarcode(barcode);
            return remoteRequest;
        },

        async addProduct(product: Product) {
            const db = await databaseService.getDb();
            const res = await db.run(
                `INSERT INTO products (
                    external_id, name, brand, category, default_unit, image_url,
                    calories_100g, proteins_100g, fat_100g, sugars_100g, salt_100g,
                    serving_size, serving_quantity, calories_serving
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    product.external_id, product.name, product.brand, product.category, product.default_unit, product.image_url,
                    product.calories_100g || null, product.proteins_100g || null, product.fat_100g || null,
                    product.sugars_100g || null, product.salt_100g || null,
                    product.serving_size || null, product.serving_quantity || null, product.calories_serving || null
                ]
            );

            if (res.changes && res.changes.lastId) {
                product.id = res.changes.lastId;
                this.products.push(product);
                return product;
            }
            return null;
        },

        async addLot(lot: Lot) {
            const db = await databaseService.getDb();
            const res = await db.run(
                `INSERT INTO lots (product_id, location_id, quantity, expiration_date) VALUES (?, ?, ?, ?)`,
                [lot.product_id, lot.location_id, lot.quantity, lot.expiration_date]
            );

            if (res.changes && res.changes.lastId) {
                lot.id = res.changes.lastId;
                this.lots.push(lot);
                return lot;
            }
            return null;
        },

        // Helper to get product for a lot
        getProduct(lot: Lot) {
            return this.products.find(p => p.id === lot.product_id);
        }
    }
});
