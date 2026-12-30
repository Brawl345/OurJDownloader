<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { BasketGroups } from '../lib/group-basket';
import { t } from '../lib/i18n';

defineProps<{ groups: BasketGroups; count: number }>();
const emit = defineEmits<{ remove: [url: string]; clear: [] }>();

const collapsed = reactive<Record<string, boolean>>({});
const copiedUrl = ref<string | null>(null);

function toggle(name: string): void {
  collapsed[name] = !collapsed[name];
}

async function copy(url: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(url);
    copiedUrl.value = url;
    setTimeout(() => {
      if (copiedUrl.value === url) copiedUrl.value = null;
    }, 1000);
  } catch (error) {
    console.error('Failed to copy:', error);
  }
}
</script>

<template>
  <section class="basket">
    <header class="basket-head">
      <h2>{{ t('linkBasketTitle') }}</h2>
      <span class="count">{{ count }}</span>
      <button type="button" class="clear" @click="emit('clear')">
        {{ t('clearBasket') }}
      </button>
    </header>

    <div class="body">
      <div v-if="groups.manual.length" class="group">
        <div v-for="item in groups.manual" :key="item.url" class="link">
          <span class="url" :title="item.url" @click="copy(item.url)">{{
            copiedUrl === item.url ? t('linkCopied') : item.url
          }}</span>
          <button type="button" class="remove" @click="emit('remove', item.url)">×</button>
        </div>
      </div>

      <div v-for="pkg in groups.packages" :key="pkg.name" class="group package">
        <button type="button" class="pkg-head" @click="toggle(pkg.name)">
          <span class="chevron" :class="{ open: !collapsed[pkg.name] }">›</span>
          <span class="pkg-name">{{ pkg.name }}</span>
          <span class="count">{{ pkg.items.length }}</span>
        </button>
        <div v-if="pkg.passwords.length" class="pkg-pass">
          {{ t('passwordLabel') }}: {{ pkg.passwords[0] }}
        </div>
        <div v-show="!collapsed[pkg.name]">
          <div v-for="item in pkg.items" :key="item.url" class="link">
            <span class="url" :title="item.url" @click="copy(item.url)">{{
              copiedUrl === item.url ? t('linkCopied') : item.url
            }}</span>
            <button type="button" class="remove" @click="emit('remove', item.url)">×</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.basket-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--border);
}

.basket-head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.count {
  font-size: 12px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.clear {
  margin-left: auto;
  border: none;
  background: none;
  color: var(--danger);
  font-size: 13px;
  padding: 0;
}

.clear:hover {
  text-decoration: underline;
}

.body {
  max-height: 220px;
  overflow-y: auto;
}

.group {
  padding: 6px 0;
}

.group + .group {
  border-top: 1px solid var(--border);
}

.link {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 4px 0;
  font-size: 12px;
  color: var(--text-muted);
}

.package .link,
.pkg-pass {
  padding-left: 16px;
}

.url {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.url:hover {
  color: var(--text);
}

.remove {
  flex-shrink: 0;
  border: none;
  background: none;
  color: var(--text-muted);
  font-size: 16px;
  line-height: 1;
  padding: 0 4px;
  border-radius: 4px;
}

.remove:hover {
  color: var(--danger);
  background: var(--danger-soft);
}

.pkg-head {
  display: flex;
  align-items: baseline;
  width: 100%;
  padding: 4px 6px 4px 0;
  border: none;
  background: none;
  color: var(--text);
  text-align: left;
}

.chevron {
  flex-shrink: 0;
  width: 16px;
  transform-origin: 3px 55%;
  transition: transform 0.15s ease;
  color: var(--text-muted);
  font-size: 15px;
  line-height: 1;
}

.pkg-head:hover .chevron {
  color: var(--text);
}

.chevron.open {
  transform: rotate(90deg);
}

.pkg-name {
  flex: 1;
  margin-right: 8px;
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pkg-pass {
  padding-bottom: 4px;
  font-size: 12px;
  color: var(--text-muted);
  overflow-wrap: anywhere;
}
</style>
