// ========================
// Service Worker設定
// ========================

// キャッシュバージョン
const CACHE_VERSION = 'vibe-todo-v1';
const CACHE_NAME = `${CACHE_VERSION}`;

// キャッシュするファイル
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    '/manifest.json'
];

// ========================
// Service Workerのインストール
// ========================
self.addEventListener('install', (event) => {
    console.log('Service Worker: インストール開始');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('キャッシュを作成:', CACHE_NAME);
                return cache.addAll(ASSETS_TO_CACHE);
            })
            .then(() => {
                console.log('所有権を要求');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('キャッシュエラー:', error);
            })
    );
});

// ========================
// Service Workerのアクティベーション
// ========================
self.addEventListener('activate', (event) => {
    console.log('Service Worker: アクティベーション開始');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        // 古いキャッシュを削除
                        if (cacheName !== CACHE_NAME) {
                            console.log('古いキャッシュを削除:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('すべてのクライアントの制御を要求');
                return self.clients.claim();
            })
    );
});

// ========================
// リクエスト処理（Fetch イベント）
// ========================
self.addEventListener('fetch', (event) => {
    // GETリクエストのみ処理
    if (event.request.method !== 'GET') {
        return;
    }

    // キャッシュファーストの戦略
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // キャッシュにある場合はそれを返す
                if (response) {
                    console.log('キャッシュから返す:', event.request.url);
                    return response;
                }

                // キャッシュにない場合はネットワークから取得
                return fetch(event.request)
                    .then((response) => {
                        // ステータスがOKでない場合はそのまま返す
                        if (!response || response.status !== 200 || response.type === 'error') {
                            return response;
                        }

                        // 取得したレスポンスをキャッシュに保存
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    })
                    .catch((error) => {
                        console.error('フェッチエラー:', error);
                        
                        // オフラインの場合、キャッシュされたHTMLを返す
                        return caches.match('/index.html')
                            .then((response) => {
                                return response || new Response(
                                    '<h1>オフラインです</h1><p>インターネット接続を確認してください。</p>',
                                    {
                                        headers: { 'Content-Type': 'text/html; charset=utf-8' }
                                    }
                                );
                            });
                    });
            })
    );
});

// ========================
// バックグラウンド同期（オプション）
// ========================
// 将来的にオンラインに戻った際にデータを同期する機能を追加可能
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-todos') {
        event.waitUntil(
            // ここで同期処理を実装
            Promise.resolve()
        );
    }
});
