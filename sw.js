/* Soboro service worker v3 (Lean Shell + Persistent On-Demand Art Cache)
   - Offline core app shell + default Royal Kingdom & active S&L/Avatar/Chor-Police sprites
   - Optional extra Arena themes & piece packs cache automatically on first use in ASSETS_CACHE
   - Persistent ASSETS_CACHE survives JS version bumps; art is cache-first with NO background refresh
     (rename a file, e.g. bg_royal_v2.jpg, or bump ASSETS_CACHE when you change an image)
   - CDN files (Tailwind, Lucide, Firebase SDK, fonts) cached so the app renders offline
   - Update prompt: new versions wait until the user taps "Refresh"
   Bump VERSION whenever you deploy a new index.html, arena_games.js, arena_studio.js, arena_ludo.js, arena_snakes.js, or sw.js. */
var VERSION = "v431";
var CACHE = "iti-connect-" + VERSION;      // app shell + core code
var ASSETS_CACHE = "iti-connect-art-v5";   // persistent art packs (survives JS updates)
var CDN_CACHE = "iti-connect-cdn-v1";      // third-party libraries and fonts
var FILES_CACHE = "iti-connect-files-v1";  // PDFs/notes saved for offline
var MAX_FILES = 40;
var MAX_RUNTIME = 150;                       // cap on non-shell entries in the shell cache

/* Lean core shell: only essential code precached on install. */
var SHELL = [
  "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./og-image.png",
  "./quiz_bank.json", "./quiz_bank_extra.json", "./quiz_arena.js", "./arena_games.js", "./arena_studio.js", "./arena_ludo.js", "./arena_snakes.js", "./chor_police.js"
];

/* Core visual assets cached in persistent ASSETS_CACHE (never re-downloaded on JS updates).
   Optional extra themes/pieces (bg_cyber, tokens_pack1..5, board_palace..ocean, etc.)
   auto-cache in ASSETS_CACHE the first time a player selects them! */
var CORE_ART = [
  "./assets/bg_default.png", "./assets/bg_royal.jpg", "./assets/bg_jungle.jpg", "./assets/board_scroll.jpg", "./assets/tokens_doll.jpg",
  "./assets/dice_skins.png", "./assets/center_emblems.png", "./assets/center_island.png",
  "./assets/sl_heads.png", "./assets/sl_ladders.png",
  "./assets/avatars.png", "./assets/cp_roles.png", "./assets/cp_roles_extra.png",
  "./assets/pc_gold.png", "./assets/pc_shield.png", "./assets/pc_nudge.png", "./assets/pc_flute.png", "./assets/pc_trap.png", "./assets/pc_freeze.png", "./assets/pc_sprint.png", "./assets/mud_trap.png",
  "./assets/power_cards.png", "./assets/crates_ludo.png", "./assets/crates_snakes.png",
  "./assets/pc_undo.png", "./assets/pc_pilot.png", "./assets/pc_history.png",
  "./assets/pc_sound_on.png", "./assets/pc_sound_off.png"
];

var CDN_PRECACHE = [
  "https://cdn.tailwindcss.com/3.4.17",
  "https://unpkg.com/lucide@0.468.0",
  "https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js",   /* PDF tools (index.html LIB_URL): keep versions in sync */
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js",
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
];
/* Only these third-party hosts are cached. Firestore, YouTube etc. are never touched. */
var CDN_HOSTS = ["cdn.tailwindcss.com", "unpkg.com", "www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", function (e) {
  /* No skipWaiting here: the page shows a "Refresh" banner and sends SKIP_WAITING. */
  e.waitUntil(Promise.all([
    /* index.html is critical: if it can't be cached the install fails and the old worker stays active. */
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        var critical = (u === "./index.html");
        return fetch(u, { cache: "no-cache" }).then(function (r) {
          if (r && r.ok) return c.put(u, r);
          if (critical) throw new Error("shell fetch failed: " + u);
        }, function (err) { if (critical) throw err; });
      }));
    }),
    caches.open(ASSETS_CACHE).then(function (c) {
      return Promise.all(CORE_ART.map(function (u) {
        return c.match(u).then(function (hit) { return hit || c.add(u).catch(function () {}); });
      }));
    }).catch(function () {}),
    caches.open(CDN_CACHE).then(function (c) {
      return Promise.all(CDN_PRECACHE.map(function (u) {
        return fetch(u, { mode: "cors" }).then(function (r) {
          if (!r || !r.ok) throw new Error("bad response");
          return c.put(u, r);
        }).catch(function () {
          /* CORS blocked: store an opaque copy so <script>/<link> loads still work offline. */
          return fetch(u, { mode: "no-cors" }).then(function (r) { return c.put(u, r); }).catch(function () {});
        });
      }));
    })
  ]));
});

self.addEventListener("activate", function (e) {
  var keep = [CACHE, ASSETS_CACHE, CDN_CACHE, FILES_CACHE];
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return keep.indexOf(k) < 0; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function trimFiles() {
  return caches.open(FILES_CACHE).then(function (c) {
    return c.keys().then(function (keys) {
      var extra = keys.length - MAX_FILES;
      var jobs = [];
      for (var i = 0; i < extra; i++) jobs.push(c.delete(keys[i]));
      return Promise.all(jobs);
    });
  });
}


/* Keep the shell cache from growing without limit: shell files are never trimmed. */
var SHELL_URLS = SHELL.map(function (u) { return new URL(u, self.location.href).href; });
function trimRuntime() {
  return caches.open(CACHE).then(function (c) {
    return c.keys().then(function (keys) {
      var extra = keys.filter(function (k) { return SHELL_URLS.indexOf(k.url) < 0; });
      var over = extra.length - MAX_RUNTIME, jobs = [];
      for (var i = 0; i < over; i++) jobs.push(c.delete(extra[i]));
      return Promise.all(jobs);
    });
  });
}

/* Files the user saved for offline use (FILES_CACHE). Resolves to the saved Response or null. */
function savedFile(req) {
  return caches.has(FILES_CACHE).then(function (has) {
    return has ? caches.open(FILES_CACHE).then(function (c) { return c.match(req.url); }) : null;
  }).catch(function () { return null; });
}
var SAVED_DEST = ["document", "iframe", "embed", "object", ""];   /* what a saved PDF/note is opened as */

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  var url = new URL(req.url);

  /* Firestore / Firebase Auth live traffic (Quiz Arena rooms): never touched by this worker. */
  if (/(^|\.)(firestore|identitytoolkit|securetoken|firebaseinstallations)\.googleapis\.com$|(^|\.)firebaseio\.com$/.test(url.hostname)) return;

  /* Third-party libraries/fonts: serve from cache, refresh in background. */
  if (url.origin !== self.location.origin) {
    if (CDN_HOSTS.indexOf(url.hostname) < 0) {
      /* Not a cached library host: only step in for documents the user saved offline. */
      if (SAVED_DEST.indexOf(req.destination) >= 0) {
        e.respondWith(savedFile(req).then(function (hit) { return hit || fetch(req); }));
      }
      return;
    }
    if (url.hostname === "www.gstatic.com" && url.pathname.indexOf("/firebasejs/") !== 0) return;
    e.respondWith(
      caches.open(CDN_CACHE).then(function (c) {
        return c.match(req).then(function (hit) {
          var net = fetch(req).then(function (res) {
            if (res && (res.ok || res.type === "opaque")) {
              return c.put(req, res.clone()).then(function () { return res; });
            }
            return res;
          }).catch(function () { return hit || Response.error(); });
          if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
          return net;
        });
      })
    );
    return;
  }

  /* Same-origin ./assets/ art packs: cache-first, fetched once, never re-downloaded in the background. */
  if (/\/assets\//.test(url.pathname)) {
    e.respondWith(
      caches.open(ASSETS_CACHE).then(function (c) {
        return c.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) {
            if (res && res.ok) {
              var copy = res.clone();
              e.waitUntil(c.put(req, copy).catch(function () {}));
            }
            return res;
          });
        });
      })
    );
    return;
  }

  /* Same-origin app shell & JS: network first, falling back to cache after 4 s on weak connections.
     Only the real app page (/ or /index.html) is stored under the shared index.html key,
     so visiting any other page can never overwrite the cached app shell.
     Files the user saved for offline use are served first. */
  e.respondWith(savedFile(req).then(function (hit) { return hit || networkFirst(e, req, url); }));
});

function networkFirst(e, req, url) {
  var pageKey = "./index.html";
  var isNav = req.mode === "navigate";
  var isShellPage = isNav && (/\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname));
  var cacheKey = isShellPage ? pageKey : req;
  /* Look only in the current shell cache so entries from other caches are never returned.
     ignoreSearch lets "file.js?v=2" find the precached "file.js" when offline. */
  var fromCache = function (key) {
    return caches.open(CACHE).then(function (c) { return c.match(key, { ignoreSearch: !isNav }); });
  };
  var fallback = function () {
    return fromCache(cacheKey).then(function (hit) {
      if (hit) return hit;
      return isNav ? fromCache(pageKey).then(function (p) { return p || Response.error(); }) : Response.error();
    });
  };
  var timer;
  /* Same freshness rule for pages and files: always revalidate with the server. */
  var netP = (isNav ? fetch(req, { cache: "no-cache" }) : fetch(new Request(req.url, { cache: "no-cache", credentials: "same-origin" }))).then(function (res) {
    if (res && res.ok) {
      /* Only complete, cacheable responses are stored; the shell key is for the app page alone. */
      if (!isNav || isShellPage) {
        var copy = res.clone();
        return caches.open(CACHE).then(function (c) {
          return c.put(cacheKey, copy).then(function () { return isShellPage ? null : trimRuntime(); });
        }).catch(function () {}).then(function () { return res; });
      }
      return res;
    }
    /* Server error (5xx): prefer the cached copy over an error page. */
    if (res && res.status >= 500) return fromCache(cacheKey).then(function (hit) { return hit || res; });
    return res;
  });
  var netSafe = netP.catch(function () { return null; });
  var timeoutP = new Promise(function (resolve) {
    timer = setTimeout(function () { fromCache(cacheKey).then(function (hit) { resolve(hit || null); }); }, 4000);
  });
  e.waitUntil(netSafe);
  return Promise.race([netSafe, timeoutP]).then(function (r) {
    clearTimeout(timer);
    return r || netSafe.then(function (n) { return n || fallback(); });
  });
}

/* Messages from the page:
   {type:"SKIP_WAITING"}              activate the waiting update
   {type:"CACHE_URLS", urls:[...]}    save files for offline use
   {type:"REMOVE_URLS", urls:[...]}   delete saved files
   {type:"LIST_FILES"}                list saved file URLs
   Replies go back as {type:"cache-result"|"files-list", ...}. */
self.addEventListener("message", function (e) {
  var d = e.data || {};
  var src = e.source;
  function reply(m) { if (src && src.postMessage) src.postMessage(m); }

  if (d.type === "SKIP_WAITING") { self.skipWaiting(); return; }

  if (d.type === "CACHE_URLS" && d.urls && d.urls.length) {
    e.waitUntil(caches.open(FILES_CACHE).then(function (c) {
      return Promise.all(d.urls.map(function (u) {
        return fetch(u, { mode: "cors" }).then(function (res) {
          if (!res || !res.ok) throw new Error("bad response");
          return c.put(u, res).then(function () { reply({ type: "cache-result", url: u, ok: true }); });
        }).catch(function () {
          reply({ type: "cache-result", url: u, ok: false });
        });
      })).then(trimFiles);
    }));
    return;
  }

  if (d.type === "REMOVE_URLS" && d.urls) {
    e.waitUntil(caches.open(FILES_CACHE).then(function (c) {
      return Promise.all(d.urls.map(function (u) { return c.delete(u); }));
    }));
    return;
  }

  if (d.type === "LIST_FILES") {
    e.waitUntil(caches.open(FILES_CACHE).then(function (c) {
      return c.keys().then(function (keys) { reply({ type: "files-list", urls: keys.map(function (k) { return k.url; }) }); });
    }));
  }
});

/* Tapping a notification focuses the app and tells it which tab to open
   (the page listens for {type:"open", tab}). */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var tab = (e.notification.data && e.notification.data.tab) || "";
  var route = ({ video: "videos", photo: "gallery" })[tab] || tab;   /* names the page's #hash router uses */
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ("focus" in list[i]) { list[i].postMessage({ type: "open", tab: tab }); return list[i].focus(); }
      }
      return self.clients.openWindow(route ? ("./#" + encodeURIComponent(route)) : "./");
    })
  );
});
