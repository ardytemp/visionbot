import * as fs from 'fs';
import * as path from 'path';

interface Product {
  title: string;
  price: string;
  link: string;
  image?: string;
}

interface Post {
  id: number;
  title: string;
  price: string;
  link: string;
  caption: string;
  status: string;
}

export const actions = {
  async uploadBatch(context: any) {
    const { state } = context;
    const rawProducts = state.get('products') || [];
    const products: Product[] = rawProducts;
    
    if (products.length === 0) {
      return { uploaded: 0, message: 'No products to upload' };
    }

    const outputDir = path.join(process.cwd(), 'tiktok_output');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const posts: Post[] = products.map((p, idx) => ({
      id: idx + 1,
      title: p.title,
      price: p.price,
      link: p.link,
      caption: `Check out this item: ${p.title} - ${p.price}. Link: ${p.link}`,
      status: 'pending'
    }));

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const outFile = path.join(outputDir, `posts-${timestamp}.json`);
    fs.writeFileSync(outFile, JSON.stringify(posts, null, 2));

    const mdFile = path.join(outputDir, `summary-${timestamp}.md`);
    const md = posts.map(p => `- [${p.title}](${p.link}) | ${p.price}`).join('\n');
    fs.writeFileSync(mdFile, `# TikTok Upload Summary\n\n${md}`);

    console.log(`[tiktok] Generated ${posts.length} post drafts in ${outputDir}`);
    return { uploaded: posts.length, outputDir, file: outFile };
  }
};
