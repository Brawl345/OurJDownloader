import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import {
  addCNLLinks,
  addManualLink,
  clearBasket,
  getBasket,
  removeFromBasket,
} from '../lib/basket';

const CNL = { packageName: 'Pkg', passwords: ['pw'], timestamp: 1 };

function createLocks() {
  const tails = new Map<string, Promise<unknown>>();
  return {
    request<T>(name: string, callback: () => Promise<T>): Promise<T> {
      const result = (tails.get(name) ?? Promise.resolve()).then(callback);
      tails.set(
        name,
        result.catch(() => undefined),
      );
      return result;
    },
  };
}

const urls = async () => (await getBasket()).map((item) => item.url);

beforeEach(() => {
  fakeBrowser.reset();
  vi.stubGlobal('navigator', { locks: createLocks() });
  vi.spyOn(fakeBrowser.action, 'setBadgeText').mockImplementation(async () => {});
  vi.spyOn(fakeBrowser.action, 'setBadgeBackgroundColor').mockImplementation(async () => {});
  return () => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  };
});

describe('basket', () => {
  it('stores all links of a submission in order with a single write', async () => {
    const set = vi.spyOn(fakeBrowser.storage.local, 'set');
    await addCNLLinks(['a', 'b', 'a', 'c'], CNL);

    expect(set).toHaveBeenCalledTimes(1);
    expect(await getBasket()).toEqual(
      ['a', 'b', 'c'].map((url) => ({ url, type: 'cnl', cnlData: CNL })),
    );
  });

  it('keeps existing entries and does not write when nothing is new', async () => {
    expect(await addManualLink('a')).toBe(true);
    const set = vi.spyOn(fakeBrowser.storage.local, 'set');

    expect(await addManualLink('a')).toBe(false);
    await addCNLLinks(['a'], CNL);
    await addCNLLinks([], CNL);

    expect(set).not.toHaveBeenCalled();
    expect(await getBasket()).toEqual([{ url: 'a', type: 'manual' }]);
  });

  it('loses no change when several run at once', async () => {
    await addCNLLinks(['old'], CNL);
    await Promise.all([
      addCNLLinks(['a', 'b'], CNL),
      addManualLink('c'),
      removeFromBasket(['old']),
      addCNLLinks(['d', 'e'], CNL),
    ]);
    expect(await urls()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('clears the basket', async () => {
    await addCNLLinks(['a', 'b'], CNL);
    await clearBasket();
    expect(await getBasket()).toEqual([]);
  });
});
