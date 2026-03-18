export const actions = {
  async uploadBatch(context: any) {
    const { state } = context;
    const products = state.get('products') || [];
    console.log(`[tiktok] Uploading ${products.length} products as videos...`);
    // TODO: implement actual upload
    return { uploaded: products.length };
  }
};
