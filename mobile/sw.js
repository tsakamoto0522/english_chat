const CACHE_NAME = 'english-conversation-v1';
const STATIC_CACHE_NAME = 'english-conversation-static-v1';
const DYNAMIC_CACHE_NAME = 'english-conversation-dynamic-v1';

// キャッシュするリソース
const STATIC_ASSETS = [
  '/mobile/',
  '/mobile/index.html',
  '/mobile/manifest.json',
  'https://cdn.socket.io/4.7.2/socket.io.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// インストールイベント - 静的アセットをキャッシュ
self.addEventListener('install', event => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then(cache => {
        console.log('[Service Worker] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[Service Worker] Skip waiting');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('[Service Worker] Cache failed:', error);
      })
  );
});

// アクティベートイベント - 古いキャッシュを削除
self.addEventListener('activate', event => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            // 新しいバージョンでないキャッシュを削除
            if (cacheName !== STATIC_CACHE_NAME && 
                cacheName !== DYNAMIC_CACHE_NAME &&
                cacheName.startsWith('english-conversation-')) {
              console.log('[Service Worker] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Claiming clients');
        return self.clients.claim();
      })
  );
});

// フェッチイベント - ネットワークリクエストをインターセプト
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Socket.IO接続やAPI呼び出しはキャッシュしない
  if (url.pathname.includes('/socket.io/') || 
      url.hostname === 'localhost' && url.port === '3001') {
    return;
  }
  
  // 静的アセットの場合
  if (STATIC_ASSETS.some(asset => request.url.includes(asset))) {
    event.respondWith(
      caches.match(request)
        .then(cachedResponse => {
          if (cachedResponse) {
            console.log('[Service Worker] Serving from static cache:', request.url);
            return cachedResponse;
          }
          
          return fetch(request)
            .then(response => {
              // レスポンスが有効な場合のみキャッシュ
              if (response && response.status === 200) {
                const responseClone = response.clone();
                caches.open(STATIC_CACHE_NAME)
                  .then(cache => {
                    cache.put(request, responseClone);
                  });
              }
              return response;
            });
        })
    );
  } 
  // その他のリクエスト（動的コンテンツ）
  else {
    event.respondWith(
      fetch(request)
        .then(response => {
          // レスポンスが有効で、GETリクエストの場合のみキャッシュ
          if (response && response.status === 200 && request.method === 'GET') {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE_NAME)
              .then(cache => {
                cache.put(request, responseClone);
              });
          }
          return response;
        })
        .catch(() => {
          // ネットワークエラーの場合、キャッシュから返す
          return caches.match(request)
            .then(cachedResponse => {
              if (cachedResponse) {
                console.log('[Service Worker] Serving from dynamic cache (offline):', request.url);
                return cachedResponse;
              }
              
              // HTMLページの場合はオフラインページを返す
              if (request.destination === 'document') {
                return caches.match('/mobile/index.html');
              }
              
              // その他の場合は空のレスポンスを返す
              return new Response('', { 
                status: 408, 
                statusText: 'Request timeout - offline' 
              });
            });
        })
    );
  }
});

// メッセージイベント - クライアントからのメッセージを処理
self.addEventListener('message', event => {
  console.log('[Service Worker] Received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    caches.keys().then(cacheNames => {
      event.ports[0].postMessage({
        type: 'CACHE_STATUS',
        caches: cacheNames
      });
    });
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    const cacheName = event.data.cacheName;
    caches.delete(cacheName).then(success => {
      event.ports[0].postMessage({
        type: 'CACHE_CLEARED',
        success: success,
        cacheName: cacheName
      });
    });
  }
});

// プッシュ通知イベント（将来の機能拡張用）
self.addEventListener('push', event => {
  console.log('[Service Worker] Push received');
  
  const options = {
    body: event.data ? event.data.text() : 'New message',
    icon: '/mobile/icon-192.png',
    badge: '/mobile/icon-72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      {
        action: 'open',
        title: 'アプリを開く',
        icon: '/mobile/icon-192.png'
      },
      {
        action: 'close',
        title: '閉じる',
        icon: '/mobile/icon-192.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('英会話アプリ', options)
  );
});

// 通知クリックイベント
self.addEventListener('notificationclick', event => {
  console.log('[Service Worker] Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then(clientList => {
        // 既にアプリが開かれている場合はフォーカス
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.includes('/mobile/') && 'focus' in client) {
            return client.focus();
          }
        }
        
        // アプリが開かれていない場合は新しく開く
        if (clients.openWindow) {
          return clients.openWindow('/mobile/');
        }
      })
    );
  }
});

// バックグラウンド同期イベント（将来の機能拡張用）
self.addEventListener('sync', event => {
  console.log('[Service Worker] Background sync:', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // バックグラウンドでデータを同期する処理
      Promise.resolve()
        .then(() => {
          console.log('[Service Worker] Background sync completed');
        })
        .catch(error => {
          console.error('[Service Worker] Background sync failed:', error);
        })
    );
  }
});

// ユーティリティ関数
function cleanupCaches() {
  return caches.keys().then(cacheNames => {
    return Promise.all(
      cacheNames.map(cacheName => {
        if (cacheName.startsWith('english-conversation-') &&
            cacheName !== STATIC_CACHE_NAME &&
            cacheName !== DYNAMIC_CACHE_NAME) {
          console.log('[Service Worker] Cleaning up cache:', cacheName);
          return caches.delete(cacheName);
        }
      })
    );
  });
}

// 定期的なクリーンアップ（24時間毎）
setInterval(cleanupCaches, 24 * 60 * 60 * 1000);