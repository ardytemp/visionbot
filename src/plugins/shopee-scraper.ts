export const actions = {
  async scrapeProducts({ limit = 20 }: { limit?: number }, context: any) {
    const { page } = context;
    if (!page.url().includes('shopee.co.id')) {
      await page.goto('https://shopee.co.id');
    }
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollBy(0, window.innerHeight));
      await new Promise(res => setTimeout(res, 1000));
    }
    const products = await page.$$eval('div.shopee-search-item-result__item, [data-sqe="item"]', (cards: any[], max: number) => {
      return cards.slice(0, max).map((card: any) => {
        const titleEl = card.querySelector('.CSS-H8WcqM, ._10Wbf-');
        const priceEl = card.querySelector('.shopee-price, ._2lI7q-');
        const linkEl = card.querySelector('a[href]');
        return {
          title: titleEl?.innerText?.trim() || '',
          price: priceEl?.innerText?.trim() || '',
          link: linkEl ? (linkEl as any).href : '',
          image: (() => {
            const img = card.querySelector('img');
            return img ? (img as any).src : '';
          })()
        };
      }).filter((p: any) => p.title && p.link);
    }, limit);
    return { count: products.length, products };
  }
};
