// 大きく仕様を変えたときはここのバージョンを "v5", "v6" に上げると全端末で即リセットされます
const CACHE_NAME = "v13";

// オフラインでも確実に動くように初期キャッシュするファイル一覧
const STATIC_FILES = [
  "./",
  "./index.html",
  "./script.js",
  "./manifest.json",
  "./css/style.css",
  "./css/style-icon.css",
  "./css/tokushima.css",
  "./css/kochi.css",
  "./css/kagawa.css",
  "./css/manner.css",
  "./tokushima-icon.html",
  "./kagawa-icon.html",
  "./ehime-icon.html",
  "./kochi-icon.html",
  "./manner.html",
  "./images/180-icon.png",
  "./images/192-icon.png",
  "./images/512-icon.png",
  "./images/overview-map-01.png"
];

// 1. インストール時：待機状態をスキップして即座に新しいSWを有効化
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      // 1つでも未作成のファイルがあっても全体が止まらない安全設計
      return Promise.allSettled(
        STATIC_FILES.map(url => cache.add(url))
      );
    })
  );
});

// 2. アクティベート時：古いキャッシュを即座に削除し、開いている画面をすぐ制御下に置く
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

// 3. 通信時：ネット優先（最新版を取得＆キャッシュも自動更新）＋ オフライン時はキャッシュ表示
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        // 正常に取得できたらスマホ内のキャッシュも最新版に書き換える
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // 圏外・オフライン時はキャッシュから返す
        return caches.match(event.request);
      })
  );
});
