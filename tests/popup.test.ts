// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import App from '../entrypoints/popup/App.vue';
import { listDevices, pingDevice } from '../lib/api/devices';
import { addLinks } from '../lib/api/linkgrabber';
import { setCredentials } from '../lib/api/session';
import type { AddLinksResult } from '../lib/api/types';
import { addCNLLinks, addManualLink, getBasket } from '../lib/basket';

vi.mock('../lib/api/devices');
vi.mock('../lib/api/linkgrabber');
vi.mock('../lib/i18n', () => ({ t: (key: string) => key }));

const urls = async () => (await getBasket()).map((item) => item.url);

beforeEach(async () => {
  fakeBrowser.reset();
  vi.spyOn(fakeBrowser.action, 'setBadgeText').mockImplementation(async () => {});
  vi.spyOn(fakeBrowser.action, 'setBadgeBackgroundColor').mockImplementation(async () => {});
  vi.mocked(listDevices).mockResolvedValue([{ id: 'd1', name: 'NAS', type: 'jd' }]);
  vi.mocked(pingDevice).mockResolvedValue(true);
  await setCredentials({ email: 'a@b.c', password: 'x' });
  return () => vi.resetAllMocks();
});

describe('sending the basket', () => {
  it('keeps links that are added while sending', async () => {
    await addCNLLinks(['a', 'b'], { packageName: 'Pkg', timestamp: 1 });
    await addManualLink('c');

    let finishFirst!: () => void;
    vi.mocked(addLinks).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishFirst = () => resolve({} as AddLinksResult);
        }),
    );

    const wrapper = mount(App);
    await vi.waitFor(() => expect(wrapper.find('.device').exists()).toBe(true));
    await wrapper.find('.device').trigger('click');

    await addManualLink('late');
    await flushPromises();
    finishFirst();

    await vi.waitFor(async () => expect(await urls()).toEqual(['late']));
    expect(vi.mocked(addLinks).mock.calls.map((call) => call[1])).toEqual([['a', 'b'], ['c']]);
    wrapper.unmount();
  });

  it('keeps only the unsent links when sending fails halfway', async () => {
    await addCNLLinks(['a', 'b'], { packageName: 'First', timestamp: 1 });
    await addCNLLinks(['c'], { packageName: 'Second', timestamp: 1 });
    await addManualLink('d');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(addLinks)
      .mockResolvedValueOnce({} as AddLinksResult)
      .mockRejectedValue(new Error('offline'));

    const wrapper = mount(App);
    await vi.waitFor(() => expect(wrapper.find('.device').exists()).toBe(true));
    await wrapper.find('.device').trigger('click');
    await vi.waitFor(() => expect(wrapper.find('.device.sending').exists()).toBe(false), 2000);

    expect(addLinks).toHaveBeenCalledTimes(2);
    expect(await urls()).toEqual(['c', 'd']);
    wrapper.unmount();
  });
});
