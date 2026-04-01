
export type Product = { 
    id: string; 
    name: string; 
    sku: string; 
    price: number; 
    companyCommission: number; 
    agentCommission: number; 
    externalCommission: number; 
    stockMin: number; 
    stockMax: number; 
    termsOfUse?: string;
};

export type CampaignWithProducts = {
    id: string;
    name: string;
    products: Product[];
};

// Mock data: products are now grouped under campaigns
let campaignsWithProductsMock: CampaignWithProducts[] = [
  {
    id: "camp-1",
    name: "Campaña Verano Luz y Gas",
    products: [
      { id: "prod_001", name: "Luz - Tarifa Plana 24h", sku: "LUZ-TP24", price: 45.00, companyCommission: 10.00, agentCommission: 20.00, externalCommission: 25.00, stockMin: 10, stockMax: 100 },
      { id: "prod_002", name: "Gas - RL.2 Invierno", sku: "GAS-RL2", price: 30.00, companyCommission: 5.00, agentCommission: 15.00, externalCommission: 18.00, stockMin: 20, stockMax: 150 },
      { id: "prod_004", name: "Luz - Tarifa Negocios", sku: "LUZ-NEG", price: 120.00, companyCommission: 25.00, agentCommission: 50.00, externalCommission: 60.00, stockMin: 5, stockMax: 50 },
    ],
  },
  {
    id: "camp-2",
    name: "Campaña Ahorro Telefonía",
    products: [
      { id: "prod_003", name: "Telefonía - Fibra + Móvil", sku: "TEL-FIBRA", price: 39.99, companyCommission: 15.00, agentCommission: 30.00, externalCommission: 35.00, stockMin: 15, stockMax: 200 },
    ],
  },
   {
    id: "camp-3",
    name: "Campaña Pymes Septiembre",
    products: [],
  },
];

/**
 * Fetches campaigns with their associated products.
 * In a real app, this would perform a database join or multiple queries.
 * @returns A promise that resolves to an array of campaigns with products.
 */
export async function getCampaignsWithProducts(): Promise<CampaignWithProducts[]> {
    console.log("Servicio: Obteniendo campañas con productos...");
    // Simulate API delay
    return new Promise(resolve => setTimeout(() => resolve(campaignsWithProductsMock), 500));
}

/**
 * Creates a new product and assigns it to the specified campaigns.
 * In a real app, this would insert a new product and create association records.
 * @param productData - The data for the new product.
 * @param campaignIds - An array of campaign IDs to associate the product with.
 * @returns A promise that resolves to the newly created product.
 */
export async function createProduct(productData: Omit<Product, 'id'>, campaignIds: string[]): Promise<Product> {
    const newProduct: Product = {
        ...productData,
        id: `prod_${Date.now()}`,
    };

    console.log("Servicio: Creando nuevo producto...", newProduct);
    
    // Add the new product to the relevant campaigns in our mock data
    campaignsWithProductsMock = campaignsWithProductsMock.map(campaign => {
        if (campaignIds.includes(campaign.id)) {
            return {
                ...campaign,
                products: [...campaign.products, newProduct]
            };
        }
        return campaign;
    });
    
    // Simulate API delay
    return new Promise(resolve => setTimeout(() => resolve(newProduct), 300));
}

// Future functions to consider for a full implementation:
// export async function updateProduct(productId: string, updateData: Partial<Product>): Promise<Product | null> { ... }
// export async function deleteProduct(productId: string): Promise<void> { ... }
// export async function assignProductToCampaign(productId: string, campaignId: string): Promise<void> { ... }
