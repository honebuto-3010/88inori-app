const CACHE_NAME = "bilingual-henro-v1";

// 実際のフォルダ構成（icon/・js/・css/・images/）と完全一致させた基本キャッシュリスト
const STATIC_FILES = [
  "./",
  "index.html",
  "manner.html",
  "manifest.json",

  // iconフォルダ内の各県一覧（4ファイル）
  "icon/tokushima-icon.html",
  "icon/kochi-icon.html",
  "icon/ehime-icon.html",
  "icon/kagawa-icon.html",

  // jsフォルダ内（3ファイル）
  "js/script.js",
  "js/distance.js",
  "js/manner.js",

  // cssフォルダ内の全ファイル（7ファイル）
  "css/style.css",
  "css/style-icon.css",
  "css/manner.css",
  "css/tokushima.css",
  "css/kochi.css",
  "css/ehime.css",
  "css/kagawa.css",

  // imagesフォルダ内の全ファイル（5ファイル）
  "images/favicon.png",
  "images/180-icon.png",
  "images/192-icon.png",
  "images/512-icon.png",
  "images/overview-map-01.png"
];

// 1. インストール時に基本ファイルをキャッシュ登録
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(
        STATIC_FILES.map(url =>
          cache.add(url).catch(err => console.warn("キャッシュ失敗（ファイル名を確認）:", url))
        )
      );
    })
  );
});

// 2. キャッシュ優先 ＋ 88ヶ所の個別お寺ページも開いた瞬間に自動でキャッシュ保存
self.addEventListener("fetch", event => {
  // 天気API（open-meteo.com）は常に最新情報を取得するためキャッシュから除外
  if (event.request.url.includes("open-meteo.com")) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then(networkResponse => {
        // 正常に読み込めた個別お寺ページ（Awa/Tosa/Iyo/Sanuki）などを自動保存
        if (networkResponse && networkResponse.status === 200 && event.request.method === "GET") {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      });
    })
  );
});

// 3. 古いバージョンのキャッシュを自動削除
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
