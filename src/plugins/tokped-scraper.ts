export const actions = {
  async login({ username, password }: { username: string; password: string }, context: any) {
    const { page, vision, executor } = context;
    await page.goto('https://www.tokopedia.com/login');
    
    // Use OCR to find username label, then click below it to focus input
    const userLabel = await vision.find({ type: 'text', text: 'username' });
    if (!userLabel) throw new Error('Username label not found');
    await executor.click(userLabel.x, userLabel.y + 20, page); // offset to input
    await executor.type(username, page);
    
    // Similarly for password
    const passLabel = await vision.find({ type: 'text', text: 'password' });
    if (!passLabel) throw new Error('Password label not found');
    await executor.click(passLabel.x, passLabel.y + 20, page);
    await executor.type(password, page);
    
    // Click login button (find by text "Login" or "Masuk")
    const loginBtn = await vision.find({ type: 'text', text: 'login' }) 
                  || await vision.find({ type: 'text', text: 'masuk' });
    if (!loginBtn) throw new Error('Login button not found');
    await executor.click(loginBtn.x, loginBtn.y, page);
    
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    return { success: true, url: page.url() };
  },

  async search({ query }: { query: string }, context: any) {
    const { page, vision, executor } = context;
    if (!page.url().includes('tokopedia.com')) {
      await page.goto('https://www.tokopedia.com');
    }
    // Find search input by placeholder text via OCR? Placeholder may not be captured
    // Instead, find search icon or button
    const searchIcon = await vision.find({ type: 'text', text: 'search' }) 
                    || await vision.find({ type: 'image', template: 'templates/search-icon.png' });
    if (searchIcon) {
      await executor.click(searchIcon.x - 50, searchIcon.y, page); // approximate left of icon
    }
    await executor.type(query, page);
    await page.keyboard.press('Enter');
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    return { success: true, url: page.url() };
  },

  async scrapeProducts({ limit = 20 }: { limit?: number }, context: any) {
    const { page } = context;
    // Scroll to load more
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => window.scrollBy(0, window.innerHeight));
      await new Promise(res => setTimeout(res, 1500));
    }
    const products = await page.$$eval(
      '.product-card, [data-testid="divProductCard"], div[data-sku]',
      (cards: any[], max: number) => {
        return cards.slice(0, max).map((card: any) => {
          const titleEl = card.querySelector('.css-bkco8b, .css-1c7uspq, h3');
          const priceEl = card.querySelector('.css-11n9vrf, .price, span[class*="price"]');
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
