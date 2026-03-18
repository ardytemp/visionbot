export const actions = {
  async login({ username, password }: { username: string; password: string }, context: any) {
    const { page } = context;
    await page.goto('https://www.tokopedia.com/login');
    await page.fill('input[name="username"]', username);
    await page.click('button[type="submit"]');
    await page.waitForSelector('input[type="password"]', { timeout: 5000 }).catch(() => null);
    if (await page.$('input[type="password"]')) {
      await page.fill('input[type="password"]', password);
      await page.click('button[type="submit"]');
    }
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    return { success: true, url: page.url() };
  },

  async search({ query }: { query: string }, context: any) {
    const { page } = context;
    if (!page.url().includes('tokopedia.com')) {
      await page.goto('https://www.tokopedia.com');
    }
    await page.focus('input[placeholder*="Search"]');
    await page.fill('input[placeholder*="Search"]', query);
    await page.press('input[placeholder*="Search"]', 'Enter');
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    return { success: true, url: page.url() };
  },

  async scrapeProducts({ limit = 20 }: { limit?: number }, context: any) {
    const { page } = context;
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollBy(0, window.innerHeight));
      await new Promise(res => setTimeout(res, 1000));
    }
    const products = await page.$$eval(
      '.product-card, [data-testid="divProductCard"]',
      (cards: any[], max: number) => {
        return cards.slice(0, max).map((card: any) => {
          const titleEl = card.querySelector('.css-bkco8b, .css-1c7uspq');
          const priceEl = card.querySelector('.css-11n9vrf, .price');
          const linkEl = card.querySelector('a');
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
      },
      limit
    );
    return { count: products.length, products };
  }
};
