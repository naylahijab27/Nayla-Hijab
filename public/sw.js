// ============================================================
// Nayla Hijab – Service Worker
// Menangani Web Push Notifications (termasuk saat layar kunci)
// ============================================================

const CACHE_NAME = 'nayla-hijab-v1';

// Install event
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// ── Push event ──────────────────────────────────────────────
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'Nayla Hijab', body: event.data ? event.data.text() : 'Ada notifikasi baru.' };
  }

  const title = data.title || 'Nayla Hijab';
  const options = {
    body: data.body || 'Ada notifikasi baru untuk Anda.',
    icon: '/icon-192.png',
    badge: '/icon-192-transparent.png',
    image: data.image || undefined,
    data: {
      url: data.url || '/',
      notificationId: data.notificationId || null,
    },
    vibrate: [200, 100, 200],
    tag: data.tag || 'nayla-notif',
    renotify: true,
    requireInteraction: data.requireInteraction || false,
    actions: data.actions || [
      { action: 'open', title: '🛍️ Lihat' },
      { action: 'close', title: 'Tutup' },
    ],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ── Notification click ───────────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const url = event.notification.data?.url || '/';
  const notifId = event.notification.data?.notificationId;

  if (event.action === 'close') return;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Tandai notif sebagai dibaca di background
      if (notifId) {
        fetch(`/api/notifications/${notifId}/read`, { method: 'PATCH' }).catch(() => {});
      }

      // Fokus tab yang sudah ada atau buka tab baru
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

// ── Push subscription change ─────────────────────────────────
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: event.oldSubscription?.options?.applicationServerKey,
    }).then((newSub) => {
      return fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: newSub }),
      });
    }).catch(() => {})
  );
});
