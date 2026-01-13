/*
 * Cache genérico em JavaScript com TTL (padrão: 1 hora).
 * - Suporta storages síncronos (localStorage) e assíncronos (AsyncStorage estilo).
 * - Cache em memória + dedupe de requisições simultâneas.
 * - Expõe `cachedFetch`, `clearCacheKey`, `clearMemoryCache`.
 *
 * Uso no browser sem bundler: inclua este script antes do weather.js e use window.cachedFetch.
 */

(function (global) {
  // in-memory
  var inMemoryCache = new Map();
  var inflight = new Map();

  function isPromise(v) {
    return !!v && typeof v.then === "function";
  }

  async function storageGet(storage, key) {
    try {
      var res = storage.getItem(key);
      if (isPromise(res)) return await res;
      return res;
    } catch (err) {
      return null;
    }
  }

  async function storageSet(storage, key, value) {
    try {
      var res = storage.setItem(key, value);
      if (isPromise(res)) await res;
    } catch (err) {
      // swallow
    }
  }

  async function storageRemove(storage, key) {
    try {
      if (typeof storage.removeItem === "function") {
        var res = storage.removeItem(key);
        if (isPromise(res)) await res;
      }
    } catch (err) {
      // swallow
    }
  }

  var DEFAULT_TTL = 60 * 60 * 1000; // 1 hora
  var DEFAULT_PREFIX = "cache:v1:";

  /**
   * cachedFetch(cacheKey, fetcher, options)
   * - cacheKey: string único (ex: "geo:saopaulo" ou "weather:lat,lng")
   * - fetcher: função async que obtém o valor quando não há cache válido
   * - options: { ttlMs, storage, prefix, bypassCache }
   */
  async function cachedFetch(cacheKey, fetcher, options) {
    options = options || {};
    var ttlMs = typeof options.ttlMs === "number" ? options.ttlMs : DEFAULT_TTL;
    var prefix = options.prefix || DEFAULT_PREFIX;
    var storage = options.storage;
    var bypass = !!options.bypassCache;
    var storageKey = "" + prefix + cacheKey;
    var now = Date.now();

    if (!bypass) {
      // checa memória
      var mem = inMemoryCache.get(storageKey);
      if (mem) {
        if (mem.ts + mem.ttl > now) {
          return mem.value;
        } else {
          inMemoryCache.delete(storageKey);
        }
      }

      // checa storage persistente
      if (storage) {
        var raw = await storageGet(storage, storageKey);
        if (raw) {
          try {
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed.ts === "number" && parsed.ttl && parsed.value !== undefined) {
              if (parsed.ts + parsed.ttl > now) {
                inMemoryCache.set(storageKey, parsed);
                return parsed.value;
              } else {
                // expirado: remove assíncrono
                storageRemove(storage, storageKey).catch(function () {});
              }
            }
          } catch (err) {
            // remove item inválido
            storageRemove(storage, storageKey).catch(function () {});
          }
        }
      }
    }

    // dedupe: retorna inflight se existir
    var existing = inflight.get(storageKey);
    if (existing) return existing;

    var p = (async function () {
      try {
        var value = await fetcher();
        var entry = { ts: Date.now(), ttl: ttlMs, value: value };
        inMemoryCache.set(storageKey, entry);
        if (storage) {
          try {
            await storageSet(storage, storageKey, JSON.stringify(entry));
          } catch (e) {
            /* swallow */
          }
        }
        return value;
      } finally {
        inflight.delete(storageKey);
      }
    })();

    inflight.set(storageKey, p);
    return p;
  }

  async function clearCacheKey(cacheKey, storage, prefix) {
    prefix = prefix || DEFAULT_PREFIX;
    var storageKey = "" + prefix + cacheKey;
    inMemoryCache.delete(storageKey);
    if (storage) {
      await storageRemove(storage, storageKey);
    }
  }

  function clearMemoryCache() {
    inMemoryCache.clear();
  }

  // export
  if (typeof module !== "undefined" && typeof module.exports !== "undefined") {
    module.exports = {
      cachedFetch: cachedFetch,
      clearCacheKey: clearCacheKey,
      clearMemoryCache: clearMemoryCache,
    };
  } else {
    global.cachedFetch = cachedFetch;
    global.clearCacheKey = clearCacheKey;
    global.clearMemoryCache = clearMemoryCache;
  }
})(typeof window !== "undefined" ? window : global);