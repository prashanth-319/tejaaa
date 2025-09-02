// PWA utility functions for offline functionality and caching

export const isOnline = (): boolean => {
  return navigator.onLine;
};

export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('✅ Service Worker registered successfully');
      return registration;
    } catch (error) {
      console.error('❌ Service Worker registration failed:', error);
      return null;
    }
  }
  return null;
};

export const checkForUpdates = async (registration: ServiceWorkerRegistration): Promise<boolean> => {
  try {
    await registration.update();
    return registration.waiting !== null;
  } catch (error) {
    console.error('Update check failed:', error);
    return false;
  }
};

export const installPWA = async (): Promise<boolean> => {
  const deferredPrompt = (window as any).deferredPrompt;
  
  if (!deferredPrompt) {
    return false;
  }

  try {
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    (window as any).deferredPrompt = null;
    return result.outcome === 'accepted';
  } catch (error) {
    console.error('PWA installation failed:', error);
    return false;
  }
};

// Offline storage utilities
export const saveOfflineAction = (action: any): void => {
  const offlineActions = getOfflineActions();
  offlineActions.push({
    ...action,
    id: Date.now().toString(),
    timestamp: new Date().toISOString()
  });
  localStorage.setItem('offlineActions', JSON.stringify(offlineActions));
};

export const getOfflineActions = (): any[] => {
  const stored = localStorage.getItem('offlineActions');
  return stored ? JSON.parse(stored) : [];
};

export const clearOfflineActions = (): void => {
  localStorage.removeItem('offlineActions');
};

// Cache management
export const clearAppCache = async (): Promise<void> => {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map(cacheName => caches.delete(cacheName))
    );
  }
};

export const getCacheSize = async (): Promise<number> => {
  if ('caches' in window && 'storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    return estimate.usage || 0;
  }
  return 0;
};

// Network status monitoring
export const addNetworkListeners = (
  onOnline: () => void,
  onOffline: () => void
): (() => void) => {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
};

// Background sync registration
export const registerBackgroundSync = async (tag: string): Promise<void> => {
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.sync.register(tag);
    } catch (error) {
      console.error('Background sync registration failed:', error);
    }
  }
};