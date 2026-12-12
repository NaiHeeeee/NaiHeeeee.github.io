/*!
 * pjax-guard.js —— 修 pjax 选择器不匹配导致的「换页退回整页刷新」与「加载遮罩一直转圈」
 *
 * 【问题】themes/fomalhaut/layout/includes/third-party/pjax.pug:6 的 pjaxSelectors 里写死了
 *   '#tag-echarts'、'#posts-echart'、'#categories-echarts'，而这三个 id 只存在于文章统计页（/tags/，由主题
 *   layout/includes/page/echarts.pug 渲染）。pjax 的 switches-selectors 在切换前会逐个比对「新文档 / 旧文档里
 *   该选择器的元素个数」，只要有一个不一致就 throw：
 *       DOM doesn’t look the same on new loaded page: ’#tag-echarts’ - new 0, old 1
 *   这个异常被 handle-response 捕获后：只触发 pjax:error（**不触发 pjax:complete**），并且调用
 *   latestChance(href) → window.location = href，也就是直接退回整页跳转。因此：
 *     ① 离开 /tags/（新旧文档里这三个 id 由 1 变 0）或进入 /tags/（由 0 变 1）都会被强制整页刷新；
 *     ② 遮罩在 pjax:send 里被 preloader.initLoading() 打开，而负责关闭它的 preloader.endLoading()
 *        是 pjax:complete 处理器的最后一句 —— complete 永远不来，遮罩就一直转（用户 2026-10-05 报的 bug）。
 *
 * 【本文件做两件事，都不需要改主题源码】
 *   1) 运行期把这三个选择器从 pjax 的 selectors 里摘掉 —— 图表脚本依旧会被 '#body-wrap' 这一项重执行，
 *      换页后图表照常重建，功能不受影响；
 *   2) 兜底层：pjax:send 后 6 秒仍未收到 pjax:complete、收到 pjax:error、以及页面从 bfcache 恢复时，
 *      都把加载遮罩关掉（preloader.endLoading()），保证任何意外都不会把读者困在加载动画里。
 * 回滚：删掉本文件，并去掉 _config.fomalhaut.yml 里引用它的那一行。
 */
!function(){"use strict";var t=["#tag-echarts","#posts-echart","#categories-echarts"];function e(e){return e&&"[object Array]"===Object.prototype.toString.call(e.selectors)&&(e.selectors=e.selectors.filter((function(e){return-1===t.indexOf(e)}))),e}var n=/<script[^>]+src=["'](\/vendor\/echarts-[\d.]+\/echarts\.min\.js)["'][^>]*><\/script>/i;function r(){try{var t=window.Pjax&&window.Pjax.prototype;if(!t||t.__pjaxGuardSanitize||"function"!=typeof t.loadContent)return;t.__pjaxGuardSanitize=!0;var e=t.loadContent;t.loadContent=function(t){if("string"!=typeof t)return e.apply(this,arguments);var r=Array.prototype.slice.call(arguments),o=n.exec(t);if(!o||(r[0]=t.replace(o[0],""),void 0!==window.echarts))return e.apply(this,r);var a=this;!function(t,e){var n=window.__pjaxGuardEcharts;if(n)n.push(e);else{n=window.__pjaxGuardEcharts=[e];var r=function(){window.__pjaxGuardEcharts=null;for(var t=0;t<n.length;t++)try{n[t]()}catch(t){}},o=document.createElement("script");o.src=t,o.onload=r,o.onerror=r,document.head.appendChild(o)}}(o[1],(function(){e.apply(a,r)}))}}catch(t){}}function o(){!function(){var t=window.Pjax;if(t&&!t.__pjaxGuardWrapped){t=n(t);try{Object.defineProperty(window,"Pjax",{configurable:!0,get:function(){return t},set:function(e){t=n(e)}})}catch(e){window.Pjax=t}}function n(t){if("function"!=typeof t||t.__pjaxGuardWrapped)return t;function n(n){return new t(e(n))}for(var r in n.__pjaxGuardWrapped=!0,n.prototype=t.prototype,t)if(Object.prototype.hasOwnProperty.call(t,r))try{n[r]=t[r]}catch(t){}return n}}(),r(),function(){try{window.pjax&&window.pjax.options&&e(window.pjax.options)}catch(t){}}()}function a(t){try{"object"==typeof preloader&&preloader&&"function"==typeof preloader.endLoading&&preloader.endLoading()}catch(t){}}o(),"loading"===document.readyState&&document.addEventListener("DOMContentLoaded",o,{once:!0}),document.addEventListener("pjax:complete",o),document.addEventListener("pjax:success",o);var c=null;document.addEventListener("pjax:send",(function(){c&&clearTimeout(c),c=setTimeout((function(){c=null,a()}),6e3)})),document.addEventListener("pjax:complete",(function(){c&&(clearTimeout(c),c=null)})),document.addEventListener("pjax:error",(function(){c&&(clearTimeout(c),c=null),a()})),window.addEventListener("pageshow",(function(t){t&&t.persisted&&a()}))}();