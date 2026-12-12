importScripts("/workbox/workbox-sw.js");
workbox.setConfig({ modulePathPrefix: "/workbox", debug: false });

workbox.core.setCacheNameDetails({
  prefix: "NaiHe",
});

self.skipWaiting();

workbox.core.clientsClaim();

// 注册成功后要立即缓存的资源列表
// 具体缓存列表在gulpfile.js中配置，见下文
workbox.precaching.precacheAndRoute([{"revision":"a76e436d27df57e8227473ecd8196f4f","url":"./404.html"},{"revision":"90d072c22499325e05ca4408a59e92ad","url":"./index.html"},{"revision":"9c021365a2a097cec4d3fe05e2a0a785","url":"./css/index.css"},{"revision":"0e15bec44e59fbb50639113c4a029501","url":"./js/main.js"},{"revision":"73e1ac1a8a564eaf84e6208131bad296","url":"./js/utils.js"},{"revision":"e4f0d6dbe4e36c958cac570aec4b16cc","url":"./manifest.json"}], {
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^v$/],
  directoryIndex: "index.html",
});

// 清空过期缓存
workbox.precaching.cleanupOutdatedCaches();

workbox.routing.registerRoute(
  ({ url, sameOrigin }) => sameOrigin && /^\/(?:vendor|js|css)\/.+\.(?:css|js)$/.test(url.pathname),
  new workbox.strategies.NetworkFirst({
    networkTimeoutSeconds: 3,
    cacheName: "naihe-static",
    plugins: [new workbox.expiration.ExpirationPlugin({ maxEntries: 160, maxAgeSeconds: 604800 })],
  })
);

// 同时覆盖整页打开和 PJAX 对文章的请求，仅保留无查询参数的公开文章。
workbox.routing.registerRoute(
  ({url, sameOrigin}) => sameOrigin && !url.search && /^\/[0-9a-f]{1,8}\/$/.test(url.pathname),
  new workbox.strategies.NetworkFirst({
    cacheName: "naihe-posts",
    networkTimeoutSeconds: 4,
    plugins: [
      new workbox.cacheableResponse.CacheableResponsePlugin({statuses: [200]}),
      new workbox.expiration.ExpirationPlugin({maxEntries: 30, maxAgeSeconds: 2592000}),
    ],
  })
);

workbox.routing.registerRoute(
  ({request, sameOrigin}) => sameOrigin && request.mode === "navigate",
  new workbox.strategies.NetworkOnly()
);

workbox.routing.setCatchHandler(({request}) => {
  if (request.mode !== "navigate") return Response.error();
  return new Response(
    '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>网络暂时不可用</title><style>body{color-scheme:light dark;background:Canvas;color:CanvasText;font:18px/1.8 system-ui;margin:18vh auto;padding:24px;max-width:30em}a{color:inherit}button{font:inherit;border:0;border-radius:12px;padding:8px 22px;margin-right:24px;background:#167570;color:white}</style><h1>暂时无法连接</h1><p>当前页面没有离线副本。你可以返回首页，重新打开最近读过的文章。</p><button onclick="location.reload()">重试</button><a href="/">返回首页</a></html>',
    {headers: {"Content-Type": "text/html; charset=utf-8"}, status: 503}
  );
});

// 只保存分流开关，避免 Worker 休眠后丢失判断。
const regionCache = caches.open('naihe-region');
const regionKey = '/__asset-region';
let mainlandUntil = regionCache.then(cache => cache.match(regionKey))
  .then(response => response ? response.text() : 0).catch(() => 0);
self.addEventListener('message', event => {
  if (event.data?.type === 'blog-version') {
    event.source.postMessage({
      type: 'blog-version',
      version: workbox.precaching.getCacheKeyForURL('/index.html')
    });
    return;
  }
  if (event.data?.type !== 'asset-region') return;
  const until = event.data.mainland === true ? Date.now() + 43200000 : 0;
  mainlandUntil = Promise.resolve(until);
  event.waitUntil(regionCache.then(cache => cache.put(regionKey, new Response(String(until)))));
});

function bitifulPath({url, request, sameOrigin}) {
  const path = url.pathname;
  if (url.search || !['image', 'font'].includes(request.destination)) return;
  // 海外分片是同源分片的后备地址，避免再次请求同一个镜像。
  if (url.origin === 'https://cdn.naihee.cn' && path.startsWith('/fonts/split/')) return;
  if (url.origin === 'https://cdn.naihee.cn' && /^\/(?:img\/|fonts\/|badge\/|(?:avatar|background)\.webp$)/.test(path)) return path;
  if (!sameOrigin) return;
  if (/^\/assets\/backgrounds\/(thumb|mobile)\/[\w-]+\.avif$/.test(path)) return path.replace('/assets/backgrounds/', '/img/');
  if (/^\/assets\/backgrounds\/(mb14|mobile|movie)\.avif$/.test(path)) return path.replace('/assets/backgrounds/', '/img/');
  if (/^\/fonts\/(fallback|lxgw-screen)\/.+\.(woff2|ttf)$/.test(path)) return path.replace('/fallback/', '/');
  if (/^\/vendor\/fortawesome-fontawesome-free-6\.0\.0\/.+\.woff2$/.test(path)) return path.replace('/vendor/', '/fonts/');
}

const bitiful = new workbox.strategies.CacheFirst({
  cacheName: 'naihe-bitiful',
  plugins: [
    new workbox.expiration.ExpirationPlugin({maxEntries: 240, maxAgeSeconds: 2592000}),
    {cacheWillUpdate: async ({response}) => response.status === 200 && !response.headers.get('content-type')?.includes('text/html') ? response : null},
  ],
});
let retryAfter = 0;
workbox.routing.registerRoute(bitifulPath, async ({event, request, params}) => {
  if (Date.now() < await mainlandUntil && Date.now() >= retryAfter) {
    try {
      const mirror = new Request('https://naihe-blogcdn.s3.bitiful.net' + params, {
        credentials: 'omit', referrerPolicy: 'origin', signal: AbortSignal.timeout(2500),
      });
      const response = await bitiful.handle({event, request: mirror});
      if (response.status === 200 && !response.headers.get('content-type')?.includes('text/html')) return response;
      if (response.status === 403) retryAfter = Date.now() + 300000;
    } catch {
      retryAfter = Date.now() + 60000;
    }
  }
  return (request.destination === 'font' ? fonts : images).handle({event, request});
});

const images = new workbox.strategies.CacheFirst({
  cacheName: 'images',
  plugins: [
    new workbox.expiration.ExpirationPlugin({
      maxEntries: 1000,
      maxAgeSeconds: 60 * 60 * 24 * 30,
    }),
    new workbox.cacheableResponse.CacheableResponsePlugin({
      statuses: [0, 200],
    }),
  ],
});
workbox.routing.registerRoute(/\.(?:png|jpg|jpeg|gif|bmp|webp|avif|svg|ico)$/, images);

const fonts = new workbox.strategies.CacheFirst({
  cacheName: "fonts",
  plugins: [
    new workbox.expiration.ExpirationPlugin({
      maxEntries: 1000,
      maxAgeSeconds: 60 * 60 * 24 * 30,
    }),
    new workbox.cacheableResponse.CacheableResponsePlugin({
      statuses: [0, 200],
    }),
  ],
});
workbox.routing.registerRoute(/\.(?:eot|ttf|woff|woff2)$/, fonts);

// 谷歌字体（可选，不需要就注释掉）
// workbox.routing.registerRoute(
//   /^https:\/\/fonts\.googleapis\.com/,
//   new workbox.strategies.StaleWhileRevalidate({
//     cacheName: "google-fonts-stylesheets",
//   })
// );
// workbox.routing.registerRoute(
//   /^https:\/\/fonts\.gstatic\.com/,
//   new workbox.strategies.CacheFirst({
//     cacheName: "google-fonts-webfonts",
//     plugins: [
//       new workbox.expiration.ExpirationPlugin({
//         maxEntries: 1000,
//         maxAgeSeconds: 60 * 60 * 24 * 30,
//       }),
//       new workbox.cacheableResponse.CacheableResponsePlugin({
//         statuses: [0, 200],
//       }),
//     ],
//   })
// );

// naihe的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/cdn\.naihee\.cn/,
  new workbox.strategies.CacheFirst({
    cacheName: 'naihe cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1000,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
)

// cdn.cbd.int的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/cdn\.cbd\.int/,
  new workbox.strategies.CacheFirst({
    cacheName: 'cdn.cbd.int cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1000,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
)

// staticfile.net的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/cdn\.staticfile\.net/,
  new workbox.strategies.CacheFirst({
    cacheName: 'staticfile.net cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1000,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
)

// npm.elemecdn.com的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/npm\.elemecdn\.com/,
  new workbox.strategies.CacheFirst({
    cacheName: 'npm.elemecdn.com cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1000,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
)

// jsd.onmicrosoft.cn的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/jsd\.onmicrosoft\.cn/,
  new workbox.strategies.CacheFirst({
    cacheName: 'jsd.onmicrosoft.cn cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1000,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
)

// // lf6-cdn-tos.bytecdntp.com的CDN资源
// workbox.routing.registerRoute(
//   /^https:\/\/lf6-cdn-tos\.bytecdntp\.com/,
//   new workbox.strategies.CacheFirst({
//     cacheName: 'lf6-cdn-tos.bytecdntp.com cdn cache',
//     plugins: [
//       new workbox.expiration.ExpirationPlugin({
//         maxEntries: 1000,
//         maxAgeSeconds: 60 * 60 * 24 * 30,
//       }),
//       new workbox.cacheableResponse.CacheableResponsePlugin({
//         statuses: [0, 200],
//       }),
//     ],
//   })
// )

// lib.baomitu.com的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/lib\.baomitu\.com/,
  new workbox.strategies.CacheFirst({
    cacheName: 'lib.baomitu.com cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1000,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
)

workbox.googleAnalytics.initialize();
