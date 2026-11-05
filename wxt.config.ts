import { defineConfig } from 'wxt';
import pkg from './package.json' with { type: 'json' };

const { release, repository } = pkg as {
  release: { channel: 'github' | 'store' | 'local' };
  repository?: { url: string };
};
const updateBase =
  release.channel === 'github' && repository
    ? `${repository.url.replace('https://github.com/', 'https://raw.githubusercontent.com/')}/HEAD`
    : undefined;

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  srcDir: '.',
  outDirTemplate: '{{browser}}{{modeSuffix}}',
  // Forced to MV3 on every browser, including Firefox: the Click'n'Load flow
  // needs declarativeNetRequest, which only exists under MV3.
  manifestVersion: 3,
  webExt: {
    disabled: process.env.NO_OPEN === '1',
  },
  manifest: ({ browser, mode }) => {
    const updates = updateBase !== undefined && mode === 'production';
    return {
      name: '__MSG_extensionName__',
      description: '__MSG_extensionDescription__',
      default_locale: 'en',
      action: {
        default_title: '__MSG_extensionName__',
      },
      ...(updates && browser === 'chrome'
        ? { update_url: `${updateBase}/updates.xml` }
        : {}),
      permissions: [
        'activeTab',
        'contextMenus',
        'notifications',
        'storage',
        'declarativeNetRequest',
        'scripting',
        'webRequest',
      ],
      host_permissions: ['http://*/*', 'https://*/*'],
      declarative_net_request: {
        rule_resources: [
          {
            id: 'cnl_rules',
            enabled: false,
            path: 'cnl-rules.json',
          },
        ],
      },
      web_accessible_resources: [
        {
          resources: ['/web_accessible_resources/jdcheck.js'],
          matches: ['http://*/*', 'https://*/*'],
        },
      ],
      browser_specific_settings: {
        gecko: {
          id: 'ourjdownloader@brawl345.github.com',
          strict_min_version: '142.0',
          data_collection_permissions: {
            required: ['authenticationInfo'],
          },
          ...(updates && browser === 'firefox'
            ? { update_url: `${updateBase}/updates.json` }
            : {}),
        },
      },
    };
  },
});
