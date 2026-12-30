<script setup lang="ts">
import { computed } from 'vue';
import { t } from '../lib/i18n';

const props = defineProps<{
  name: string;
  status: 'checking' | 'online' | 'offline';
  active: boolean;
  sending?: boolean;
  busy?: boolean;
}>();

defineEmits<{ select: [] }>();

const offline = computed(() => props.status === 'offline');

const statusTitle = computed(() => {
  if (props.status === 'online') return t('deviceStatusOnline');
  if (props.status === 'offline') return t('deviceStatusOffline');
  return t('deviceStatusUnknown');
});
</script>

<template>
  <button
    type="button"
    class="device"
    :class="{ active: active && !offline, sending, offline }"
    :disabled="busy || offline"
    @click="$emit('select')"
  >
    <span class="dot" :class="status" :title="statusTitle"></span>
    <span class="name">{{ name }}</span>
    <span v-if="sending" class="hint">{{ t('sendingToDevice') }}</span>
    <span v-else-if="offline" class="hint">{{ t('deviceStatusOffline') }}</span>
    <span v-else-if="active" class="hint">{{ t('sendToDevice') }}</span>
  </button>
</template>

<style scoped>
.device {
  display: flex;
  align-items: baseline;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  font-size: 14px;
  line-height: 16px;
  text-align: left;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.1s ease;
}

.device.active:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.device.active:active {
  transform: scale(0.99);
}

.device.offline {
  color: var(--text-muted);
  opacity: 1;
}

.device.sending {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-color: var(--accent);
  color: var(--text);
  opacity: 1;
}

.device.sending::before,
.device.sending::after {
  content: '';
  position: absolute;
  z-index: -1;
  left: 0;
  width: 70%;
  transform: translateX(-100%);
  animation: whoosh 0.85s cubic-bezier(0.45, 0, 0.35, 1) infinite;
}

.device.sending::before {
  top: 0;
  bottom: 0;
  background: linear-gradient(
    to right,
    transparent,
    color-mix(in srgb, var(--accent) 8%, transparent) 40%,
    color-mix(in srgb, var(--accent) 30%, transparent) 92%,
    transparent
  );
}

.device.sending::after {
  bottom: 0;
  height: 2px;
  background: linear-gradient(to right, transparent, var(--accent) 92%, transparent);
}

@keyframes whoosh {
  to {
    transform: translateX(145%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .device.sending {
    background: var(--accent-soft);
  }

  .device.sending::before,
  .device.sending::after {
    display: none;
  }
}

.dot {
  flex-shrink: 0;
  align-self: center;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--unknown);
}

.dot.online {
  background: var(--online);
}

.dot.offline {
  background: var(--offline);
}

.dot.checking {
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  50% {
    opacity: 0.4;
  }
}

.name {
  flex: 1;
  font-weight: 550;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hint {
  font-size: 13px;
}

.device.active .hint {
  font-weight: 550;
  color: var(--accent);
}
</style>
