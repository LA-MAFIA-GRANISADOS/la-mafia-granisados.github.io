/* La app de pedidos se movió a /pedir/ (con su propio service worker).
   Este archivo reemplaza al viejo de la raíz: borra su caché y se desinstala,
   para que los celulares que ya tenían la app vean la página nueva. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith('la-mafia-')).map(k => caches.delete(k)));
  await self.registration.unregister();
  const clients = await self.clients.matchAll({ type: 'window' });
  clients.forEach(c => c.navigate(c.url));
})()));
