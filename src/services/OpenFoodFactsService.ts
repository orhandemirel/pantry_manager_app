
export interface OpenFoodFactsProduct {
    product_name?: string;
    brands?: string;
    categories?: string;
    image_url?: string;
    code: string;
}

export class OpenFoodFactsService {
    private static readonly BASE_URL = 'https://world.openfoodfacts.org/api/v0/product';

    async getProductByBarcode(barcode: string): Promise<OpenFoodFactsProduct | null> {
        try {
            const response = await fetch(`${OpenFoodFactsService.BASE_URL}/${barcode}.json`);
            if (!response.ok) {
                throw new Error(`API Error: ${response.statusText}`);
            }

            const data = await response.json();

            if (data.status === 1 && data.product) {
                return {
                    product_name: data.product.product_name,
                    brands: data.product.brands,
                    categories: data.product.categories,
                    image_url: data.product.image_url,
                    code: data.code,
                };
            }

            return null;
        } catch (error) {
            console.error('Error fetching product from OpenFoodFacts:', error);
            return null;
        }
    }
}

export const openFoodFactsService = new OpenFoodFactsService();
