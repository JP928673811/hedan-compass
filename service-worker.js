// 战略武器发射控制系统 - Service Worker
const CACHE_NAME = 'nuclear-launch-system-v1.0.0';

// 需要缓存的资源列表
const RESOURCES_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.8/dist/chart.umd.min.js'
];

// 安装 Service Worker
self.addEventListener('install', (event) => {
  console.log('[Service Worker] 安装中...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] 缓存资源');
        return cache.addAll(RESOURCES_TO_CACHE);
      })
      .then(() => {
        console.log('[Service Worker] 跳过等待');
        return self.skipWaiting();
      })
  );
});

// 激活 Service Worker
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] 激活中...');
  
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('[Service Worker] 删除旧缓存:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('[Service Worker] 接管控制权');
      return self.clients.claim();
    })
  );
});

// 拦截网络请求
self.addEventListener('fetch', (event) => {
  console.log('[Service Worker] 拦截请求:', event.request.url);
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // 如果在缓存中找到资源，直接返回缓存的资源
        if (response) {
          console.log('[Service Worker] 从缓存返回:', event.request.url);
          return response;
        }
        
        // 否则发起网络请求
        console.log('[Service Worker] 发起网络请求:', event.request.url);
        return fetch(event.request)
          .then((response) => {
            // 检查响应是否有效
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // 克隆响应，因为响应是流，只能使用一次
            const responseToCache = response.clone();
            
            // 将新获取的资源添加到缓存
            caches.open(CACHE_NAME)
              .then((cache) => {
                console.log('[Service Worker] 缓存新资源:', event.request.url);
                cache.put(event.request, responseToCache);
              })
              .catch((error) => {
                console.error('[Service Worker] 缓存失败:', error);
              });
            
            return response;
          })
          .catch((error) => {
            console.error('[Service Worker] 网络请求失败:', error);
            // 可以在这里返回一个离线页面
            return caches.match('/index.html');
          });
      })
  );
});

// 后台同步
self.addEventListener('sync', (event) => {
  if (event.tag === 'nuclear-mission-sync') {
    console.log('[Service Worker] 执行后台同步');
    event.waitUntil(syncMissionData());
  }
});

// 推送通知
self.addEventListener('push', (event) => {
  console.log('[Service Worker] 收到推送通知');
  
  const data = event.data ? event.data.json() : {};
  const options = {
    body: data.body || '有新的战略任务需要处理',
    icon: '/',
    badge: '/',
    data: {
      url: data.url || '/'
    }
  };
  
  event.waitUntil(
    self.registration.showNotification('战略武器系统', options)
  );
});

// 通知点击
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] 通知被点击');
  
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      const url = event.notification.data.url;
      
      for (const client of clientList) {
        if (client.url === url && 'focus' in client) {
          return client.focus();
        }
      }
      
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

// 同步任务数据的函数
function syncMissionData() {
  return new Promise((resolve, reject) => {
    // 这里可以实现与服务器同步任务数据的逻辑
    console.log('[Service Worker] 同步任务数据');
    resolve();
  });
}

// 周期性同步
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'nuclear-status-check') {
    console.log('[Service Worker] 执行周期性同步');
    event.waitUntil(checkSystemStatus());
  }
});

// 检查系统状态
function checkSystemStatus() {
  return new Promise((resolve, reject) => {
    // 这里可以实现检查系统状态的逻辑
    console.log('[Service Worker] 检查系统状态');
    resolve();
  });
}

// 错误处理
self.addEventListener('error', (event) => {
  console.error('[Service Worker] 错误:', event.error);
});

// 未处理的rejection
self.addEventListener('unhandledrejection', (event) => {
  console.error('[Service Worker] 未处理的rejection:', event.reason);
});

console.log('[Service Worker] 初始化完成');