import { browser } from 'wxt/browser';
import { withLock } from './lock';

export interface CNLData {
  packageName?: string;
  passwords?: string[];
  sourceUrl?: string;
  timestamp: number;
}

export interface BasketItem {
  url: string;
  type: 'manual' | 'cnl';
  cnlData?: CNLData;
}

export const BASKET_STORAGE_KEY = 'linkgrabber_basket';
const BASKET_LOCK = 'linkgrabber-basket';

export async function getBasket(): Promise<BasketItem[]> {
  const result = await browser.storage.local.get(BASKET_STORAGE_KEY);
  return (result[BASKET_STORAGE_KEY] as BasketItem[]) ?? [];
}

async function saveBasket(items: BasketItem[]): Promise<void> {
  await browser.storage.local.set({ [BASKET_STORAGE_KEY]: items });
  await updateBadge(items.length);
}

function addItems(items: BasketItem[]): Promise<boolean> {
  return withLock(BASKET_LOCK, async () => {
    const basket = await getBasket();
    const known = new Set(basket.map((item) => item.url));
    const previousCount = basket.length;
    for (const item of items) {
      if (known.has(item.url)) continue;
      known.add(item.url);
      basket.push(item);
    }
    if (basket.length === previousCount) return false;
    await saveBasket(basket);
    return true;
  });
}

export function addManualLink(url: string): Promise<boolean> {
  return addItems([{ url, type: 'manual' }]);
}

export async function addCNLLinks(urls: string[], cnlData: CNLData): Promise<void> {
  await addItems(urls.map((url) => ({ url, type: 'cnl', cnlData })));
}

export function removeFromBasket(urls: string[]): Promise<void> {
  const removed = new Set(urls);
  return withLock(BASKET_LOCK, async () => {
    const basket = await getBasket();
    await saveBasket(basket.filter((item) => !removed.has(item.url)));
  });
}

export function clearBasket(): Promise<void> {
  return withLock(BASKET_LOCK, () => saveBasket([]));
}

export async function updateBadge(count?: number): Promise<void> {
  const total = count ?? (await getBasket()).length;
  await browser.action.setBadgeText({ text: total > 0 ? String(total) : '' });
  if (total > 0) {
    await browser.action.setBadgeBackgroundColor({ color: '#34c759' });
  }
}
