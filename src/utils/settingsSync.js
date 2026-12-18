const CHANNEL_NAME = 'mediroc_settings_channel';
const STORAGE_KEY = 'mediroc_settings_updated_at';

export function applyBrandMeta(settings) {
  if (!settings || typeof document === 'undefined') return;
  const siteName = settings.siteName || 'mediroc car';
  const tagline = settings.tagline || 'Location de Véhicules';
  document.title = `${siteName} — ${tagline}`;

  if (settings.logoUrl) {
    let link = document.querySelector("link[rel*='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = settings.logoUrl;
  }
}

export function broadcastSettingsUpdate(settings) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: 'SETTINGS_UPDATED', settings, at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel restriction in strict sandboxes
  }
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage restriction
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mediroc:settings-updated', { detail: settings }));
  }
}

export function subscribeSettingsUpdate(onUpdate, onRefetch) {
  let ch = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = (event) => {
        if (event?.data?.type === 'SETTINGS_UPDATED' && event.data.settings) {
          onUpdate?.(event.data.settings);
        } else {
          onRefetch?.();
        }
      };
    }
  } catch {
    // Ignore BroadcastChannel errors
  }

  const onStorage = (e) => {
    if (e.key === STORAGE_KEY) onRefetch?.();
  };
  const onCustom = (e) => {
    if (e.detail) onUpdate?.(e.detail);
    else onRefetch?.();
  };
  const onFocus = () => onRefetch?.();
  const onVisibility = () => {
    if (document.visibilityState === 'visible') onRefetch?.();
  };

  window.addEventListener('storage', onStorage);
  window.addEventListener('mediroc:settings-updated', onCustom);
  window.addEventListener('focus', onFocus);
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    try {
      ch?.close();
    } catch {
      // ignore
    }
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('mediroc:settings-updated', onCustom);
    window.removeEventListener('focus', onFocus);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
