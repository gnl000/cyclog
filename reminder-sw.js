// 생리 예정일 알림. vite-plugin-pwa가 만드는 서비스 워커가 불러온다.
// 푸시에는 내용이 없다. 문구는 앱이 언어에 맞춰 넣어 둔 것을 쓴다 (src/push/reminder.ts).
self.addEventListener('push', (event) => {
  event.waitUntil(
    (async () => {
      let title = 'Cyclog';
      let body = '';
      try {
        const saved = await (await caches.open('cyclog-reminder')).match('text');
        if (saved) {
          const text = await saved.json();
          const now = new Date();
          const left = Math.round((Date.parse(text.due) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
          title = text.title;
          body = text.bodies[left] ?? '';
        }
      } catch {
        // 문구를 못 읽어도 알림은 띄운다
      }
      await self.registration.showNotification(title, {
        body,
        tag: 'cyclog-reminder',
        icon: new URL('icon-192.png', self.registration.scope).href,
      });
    })(),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const partner = new URL('partner/', self.registration.scope).href;
      const open = await self.clients.matchAll({ type: 'window' });
      const app = open.find((c) => c.url.startsWith(self.registration.scope) && !c.url.startsWith(partner));
      await (app ? app.focus() : self.clients.openWindow(self.registration.scope));
    })(),
  );
});
