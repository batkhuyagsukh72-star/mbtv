/* Зөвхөн мэдэгдэл харуулна, хуудас хадгалахгүй */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || 'MBTV', { body: d.body || '', icon: 'icon-192.png', image: d.image || undefined, tag: d.tag || 'mbtv', renotify: true, data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.openWindow(new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href)); });
