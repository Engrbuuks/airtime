/* Airtime Desk: shows phone notifications. Upload this beside index.html. */
const API = new URL(self.location.href).searchParams.get('api') || '';

async function sha256hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let msg = { title: 'Airtime Desk', body: 'Open the app to see what needs you.', tag: 'airtime-desk' };
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub && API) {
        const r = await fetch(API + '?pm=' + await sha256hex(sub.endpoint));
        const j = await r.json();
        if (j && j.title) msg = j;
      }
    } catch (e) { /* show the generic message */ }
    await self.registration.showNotification(msg.title, {
      body: msg.body, tag: msg.tag || 'airtime-desk', renotify: true,
      icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [200, 100, 200, 100, 200], requireInteraction: false
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) { await c.focus(); return; } }
    await self.clients.openWindow('./#queue');
  })());
});
