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
    // Multiple possible selectors for search bar
    const searchSelectors = [
      'input[placeholder*="Search"]',
      'input[aria-label="Search"]',
      'input[type="search"]',
      'input[placeholder="Search"]'
    ];
    let searchInput: any = null;
    for (const sel of searchSelectors) {
      try {
        const el = await page.$(sel);
        if (el) {
          searchInput = el;
          break;
        }
      } catch (e) {}
    }
    if (!searchInput) {
      throw new Error('Search input not found on Tokped');
    }
    await searchInput.focus();
    await searchInput.fill('');
    await page.keyboard.type(query);
    await page.keyboard.press('Enter');
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    return { success: true, url: page.url() };
  },

  async scrapeProducts({ limit = 20 }: { limit?: number }, context: any) {
    const { page } = context;
    // Scroll to load more items
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollBy(0, window.innerHeight * 0.8));
      await new Promise(res => setTimeout(res, 1000));
    }

    // More robust selectors for product cards
    const cardSelectors = [
      '.product-card',
      '[data-testid="divProductCard"]',
      '.css-bkco8b',
      '.css-1c7uspq',
      'div[data-sqe="item"]',
      'div[class*="product-card"]'
    ];

    let products = [];
    for (const cardSel of cardSelectors) {
      const cards = await page.$$(cardSel);
      if (cards.length > 0) {
        products = await page.$$eval(cardSel, (els: any[], max: number) => {
          return els.slice(0, max).map((card: any) => {
            const titleEl = card.querySelector('.css-bkco8b, .css-1c7uspq, .title, [class*="title"], h3, h4');
            const priceEl = card.querySelector('.css-11n9vrf, .price, [class*="price"], .prd-price');
            const linkEl = card.querySelector('a[href]');
            const imgEl = card.querySelector('img[src]');
            // Fallback: try to find any text that looks like price
            let price = priceEl?.innerText?.trim() || '';
            if (!price) {
              const text = card.innerText || '';
              const match = text.match(/Rp[\d\.]+/);
              if (match) price = match[0];
            }
            return {
              title: titleEl?.innerText?.trim() || '',
              price,
              link: linkEl ? (linkEl).href : '',
              image: imgEl ? (imgEl).src : ''
            };
          }).filter((p: any) => p.title && p.link);
        }, limit);
        if (products.length >= limit) break;
      }
    }

    // Deduplicate by link
    const unique = [];
    const seen = new Set<string>();
    for (const p of products) {
      if (!seen.has(p.link)) {
        seen.add(p.link);
        unique.push(p);
      }
      if (unique.length >= limit) break;
    }

    return { count: unique.length, products: unique };
  }
};
