let loadPromise = null;

/**
 * Загружает Yandex Maps JS API один раз и переиспользует между монтированиями.
 * Возвращает промис, который резолвится глобальным объектом window.ymaps.
 */
export function loadYandexMaps() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("loadYandexMaps can only run in the browser"));
  }

  if (window.ymaps && window.ymaps.Map) {
    return Promise.resolve(window.ymaps);
  }

  if (loadPromise) {
    return loadPromise;
  }

  const apiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY;
  const suggestApiKey = process.env.NEXT_PUBLIC_YANDEX_SUGGEST_API_KEY;

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById("yandex-maps-script");
    if (existing) {
      existing.addEventListener("load", () => {
        window.ymaps.ready(() => resolve(window.ymaps));
      });
      existing.addEventListener("error", reject);
      return;
    }

    const script = document.createElement("script");
    script.id = "yandex-maps-script";
    const params = new URLSearchParams({ apikey: apiKey || "", lang: "ru_RU" });
    if (suggestApiKey) params.set("suggest_apikey", suggestApiKey);
    script.src = `https://api-maps.yandex.ru/2.1/?${params.toString()}`;
    script.async = true;
    script.onload = () => {
      if (!window.ymaps) {
        reject(new Error("Yandex Maps script loaded but window.ymaps is missing"));
        return;
      }
      window.ymaps.ready(() => resolve(window.ymaps));
    };
    script.onerror = () => reject(new Error("Не удалось загрузить Yandex Maps"));
    document.head.appendChild(script);
  });

  return loadPromise;
}
