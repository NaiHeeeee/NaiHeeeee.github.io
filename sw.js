importScripts("/workbox/workbox-sw.js");
workbox.setConfig({ modulePathPrefix: "/workbox", debug: false });

workbox.core.setCacheNameDetails({
  prefix: "NaiHe",
});

self.skipWaiting();

workbox.core.clientsClaim();

// 注册成功后要立即缓存的资源列表
// 具体缓存列表在gulpfile.js中配置，见下文
workbox.precaching.precacheAndRoute([{"revision":"f8bda6cf8993bccae19a2120c659c702","url":"./404.html"},{"revision":"e5ae50d5f7ab5797c4534f3fdf596de9","url":"./index.html"},{"revision":"e4f0d6dbe4e36c958cac570aec4b16cc","url":"./manifest.json"},{"revision":"3679211d362329f900044bdb41a52bf2","url":"./search.xml"},{"revision":"01f4ee296c5fa07a20218a09ce460228","url":"./img/avatar.avif"},{"revision":"f9d1d2e031303a31c4d4d6f9a54231a9","url":"./assets/r2.avif"},{"revision":"aa758e2269770eef6fa4404953363e9f","url":"./assets/badge/Fomalhaut-rest.svg"},{"revision":"0d27cddd7ae595e46b8c6b6859234b24","url":"./assets/badge/Fomalhaut-work.svg"},{"revision":"079de733609fedfaf6076b4aee83a565","url":"./img/favicon.ico"},{"revision":"3a867c1ea947834b92530f9d57fa799a","url":"./vendor/fancyapps-ui-4.0.31/fancybox.min.css"},{"revision":"36d470906e113ece539dd8d61cef925b","url":"./fonts/lxgw-screen/home-0a409e5103dd.woff2"},{"revision":"b4c8dfc8f8fb0ae95f86a1ab6f98acd8","url":"./vendor/tags/assets/carousel-touch.js"},{"revision":"f055dd5ce6b32933f4033b40a349ee65","url":"./vendor/instant.page-5.1.0/instantpage.min.js"},{"revision":"d810aff16a7f45392bdeec5493ebee8e","url":"./vendor/pjax-0.2.8/pjax.min.js"},{"revision":"ad98572d415d2f2452845a6068a913c0","url":"./vendor/clipboard-2.0.10/clipboard.min.js"},{"revision":"094ce2780af2906e8916dc4c4eab6ee1","url":"./vendor/pace-js@1.2.4/pace.min.js"},{"revision":null,"url":"/css/index.css?v=d2da5c46b7a8"},{"revision":null,"url":"/css/fa6-all.min.css?v=3db22f719a98"},{"revision":null,"url":"/fonts/lxgw-screen/result.css?v=5d0da49c2807"},{"revision":null,"url":"/fonts/appearance.css?v=9544971c65a5"},{"revision":null,"url":"/css/aside-calendar.css?v=eab56982a9e8"},{"revision":null,"url":"/css/twikoo.css?v=be85b30616a9"},{"revision":null,"url":"/css/site-inject.css?v=021af64a0acd"},{"revision":null,"url":"/css/navigation.css?v=662a569ee36c"},{"revision":null,"url":"/css/icon-system.css?v=4f2d7ac5341d"},{"revision":null,"url":"/css/mobile-home-polish.css?v=94e3b956d221"},{"revision":null,"url":"/css/mobile-drawer.css?v=f0d294d04d6f"},{"revision":null,"url":"/css/avatar-glow.css?v=7212473e8dee"},{"revision":null,"url":"/js/defer-0.js?v=6381b1dbed5e"},{"revision":null,"url":"/js/inject/right-menu-state-boot.js?v=032e48a64ab4"},{"revision":null,"url":"/css/typewriter.css?v=0f9222a25d31"},{"revision":null,"url":"/css/widgets-0.css?v=77a927d0e8d2"},{"revision":null,"url":"/js/aside-calendar.js?v=9796d930b2c3"},{"revision":null,"url":"/js/utils.js?v=61e8b709be6b"},{"revision":null,"url":"/js/main.js?v=a567fbb2da10"},{"revision":null,"url":"/js/lazyload.iife.min.js?v=aa4004dfcf8b"},{"revision":null,"url":"/js/inject/pace-pjax.js?v=d6c763a8a39a"},{"revision":null,"url":"/js/iconfont-sprite.min.js?v=38e6bed828fa"},{"revision":null,"url":"/js/notify.js?v=fa24b1886164"},{"revision":null,"url":"/js/inject/update-notice.js?v=b619bc035299"},{"revision":null,"url":"/js/lunar.js?v=58291a41025f"},{"revision":null,"url":"/js/data/voyager1.js?v=ffd08b2bae34"},{"revision":null,"url":"/js/data/holidays.js?v=02f3bc167bb2"},{"revision":null,"url":"/js/defer-1.js?v=e699bee4fa5c"},{"revision":null,"url":"/js/fomal.js?v=c788525984d8"},{"revision":null,"url":"/js/wechat-qr.js?v=915aa64d4732"},{"revision":null,"url":"/js/festival.js?v=f0e580290d04"},{"revision":null,"url":"/js/author-status.js?v=605c99b9edef"},{"revision":null,"url":"/js/footer-music.js?v=95f8df0648e7"},{"revision":null,"url":"/js/pjax-guard.js?v=c9f4f447d60b"},{"revision":null,"url":"/js/defer-2.js?v=a261b8ce8cce"},{"revision":null,"url":"/js/live2d-widget-v3.js?v=7c28a6724ad5"},{"revision":null,"url":"/js/inject/page-assets.js?v=603ae2db7543"}], {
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
const isDomesticHost = /(?:^|\.)naihee\.cn$/i.test(self.location.hostname);
let mainlandUntil = regionCache.then(cache => cache.match(regionKey))
  .then(async response => response ? (Number(await response.text()) || 0) : 0).catch(() => 0);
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
  if (!until) retryAfter = 0;
  mainlandUntil = Promise.resolve(until);
  event.waitUntil(regionCache.then(cache => cache.put(regionKey, new Response(String(until)))));
});

function bitifulPath({url, request, sameOrigin}) {
  const path = url.pathname;
  if (url.search || !['image', 'font'].includes(request.destination)) return;
  // 海外分片是同源分片的后备地址，避免再次请求同一个镜像。
  if (url.origin === 'https://cdn.naihee.cn' && path.startsWith('/fonts/split/')) return;
  if (url.origin === 'https://cdn.naihee.cn' && /^\/(?:img\/|fonts\/|badge\/|(?:avatar|background)\.webp$)/.test(path)) return path;
  // 国内多吉云线路（*.naihee.cn）同源静态资源本身就在国内 CDN，跳过二次跨域改写，省去额外 TLS 握手。
  if (!sameOrigin || isDomesticHost) return;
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

// registry.npmmirror.com 与 cdn.jsdelivr.net（Algolia / Twikoo / MathJax 双源缓存）
workbox.routing.registerRoute(
  /^https:\/\/(?:registry\.npmmirror\.com|cdn\.jsdelivr\.net)\//,
  new workbox.strategies.CacheFirst({
    cacheName: 'npm-cdn-cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

// jsd.onmicrosoft.cn的CDN资源
workbox.routing.registerRoute(
  /^https:\/\/jsd\.onmicrosoft\.cn/,
  new workbox.strategies.CacheFirst({
    cacheName: 'jsd.onmicrosoft.cn cdn cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);
