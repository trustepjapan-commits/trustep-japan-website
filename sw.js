/*
 * TRUSTEP JAPAN - Service Worker
 * 役割: スマホの「ホーム画面に追加（アプリ化）」を可能にし、通信が切れたときだけ
 *       直前に見たページの控えを表示する。通常は常に最新を取りに行く（ネットワーク優先）
 *       ので、本番を更新しても古いページが残らない。
 */
const CACHE = 'trustep-v1';
const OFFLINE_URL = '/offline.html';

// インストール時: オフライン用の予備ページだけ先に控える
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([OFFLINE_URL, '/'])).catch(() => {})
  );
  self.skipWaiting();
});

// 有効化時: 古い版の控えを掃除する
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // GET 以外や別ドメインへの通信は、そのまま素通し（控えない）
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) {
    return;
  }

  // ページの表示（画面遷移）: まず通信を試し、失敗したら控え→予備ページの順
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match(OFFLINE_URL))
        )
    );
    return;
  }

  // 画像やCSSなどの部品: まず通信、失敗したら控え
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req))
  );
});
