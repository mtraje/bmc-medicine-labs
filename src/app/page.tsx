import SearchEngine from '@/components/SearchEngine';

const CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRZHyK3W4dBexfUaNntsUn47IdiRVf_BRA3Mk_tlflz0LbIGknFqf34l1W2UJnO9Wg4RWv2APXHAXdO/pub?gid=2123231998&single=true&output=csv';

export interface Product {
  particular: string;
  category: string;
  price: string;
}

function parseCSV(text: string): { headers: string[]; products: Product[] } {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return { headers: [], products: [] };

  const headers = lines[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim());

  const findCol = (...keywords: string[]) => {
    for (const kw of keywords) {
      const h = headers.find((h) => h.toLowerCase().includes(kw.toLowerCase()));
      if (h) return h;
    }
    return headers[0] || '';
  };

  const colParticular = findCol('particular', 'name', 'item', 'product', 'description');
  const colCategory = findCol('category', 'cat', 'type', 'group');
  const colPrice = findCol('price', 'rate', 'amount', 'cost', 'value');

  const products: Product[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols: string[] = [];
    let cur = '';
    let inQ = false;
    for (const c of lines[i]) {
      if (c === '"') inQ = !inQ;
      else if (c === ',' && !inQ) { cols.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    cols.push(cur.trim());

    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] || '').replace(/^"|"$/g, '').trim();
    });

    if (Object.values(obj).some((v) => v)) {
      products.push({
        particular: obj[colParticular] || '',
        category: obj[colCategory] || '',
        price: obj[colPrice] || '',
      });
    }
  }

  return { headers, products };
}

async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(CSV_URL, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const { products } = parseCSV(text);
    return products;
  } catch (e) {
    console.error('Failed to fetch sheet:', e);
    return [];
  }
}

export default async function Home() {
  const products = await fetchProducts();
  return <SearchEngine products={products} />;
}
