'use client';

import { useState, useEffect, useRef, useId, useCallback } from 'react';
import { LocateFixed, Loader2, Search, X, AlertTriangle, MapPin } from 'lucide-react';
import { loadYandexMaps } from '../lib/loadYandexMaps';

const TASHKENT_CENTER = [41.311151, 69.279737];
// Грубая рамка вокруг Ташкента и области — чтобы поиск был приоритетно локальным,
// но не зависел от текущих (возможно ещё не готовых) границ карты.
const TASHKENT_BOUNDS = [
  [40.95, 68.95],
  [41.65, 69.65],
];
const NO_KEY = !process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY;
const HAS_SUGGEST_KEY = Boolean(process.env.NEXT_PUBLIC_YANDEX_SUGGEST_API_KEY);

export default function AddressMapPicker({ value, onChange }) {
  const containerId = `yandex-map-${useId().replace(/[:]/g, '')}`;
  const mapRef = useRef(null);
  const placemarkRef = useRef(null);

  const [ymaps, setYmaps] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const autoLocateTriedRef = useRef(false);
  const debounceRef = useRef(null);
  const searchRequestRef = useRef(0);

  // Грузим Yandex Maps один раз
  useEffect(() => {
    if (NO_KEY) {
      setLoadError(true);
      return;
    }
    let cancelled = false;
    loadYandexMaps()
      .then((api) => {
        if (!cancelled) setYmaps(api);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setAddressFromCoords = useCallback(
    (coords) => {
      if (!ymaps) return;
      setResolving(true);
      ymaps
        .geocode(coords)
        .then((res) => {
          const obj = res.geoObjects.get(0);
          const address = obj ? obj.getAddressLine() : `${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
          setResolving(false);
          onChange({ lat: coords[0], lng: coords[1], address });
        })
        .catch(() => {
          setResolving(false);
          onChange({ lat: coords[0], lng: coords[1], address: `${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}` });
        });
    },
    [ymaps, onChange]
  );

  const placePin = useCallback(
    (coords, knownAddress) => {
      if (!mapRef.current || !ymaps) return;

      if (placemarkRef.current) {
        placemarkRef.current.geometry.setCoordinates(coords);
      } else {
        const placemark = new ymaps.Placemark(
          coords,
          {},
          {
            preset: 'islands#violetDotIcon',
            draggable: true,
          }
        );
        placemark.events.add('dragend', () => {
          const newCoords = placemark.geometry.getCoordinates();
          setAddressFromCoords(newCoords);
        });
        mapRef.current.geoObjects.add(placemark);
        placemarkRef.current = placemark;
      }

      mapRef.current.setCenter(coords, 16, { duration: 300 });

      if (knownAddress) {
        onChange({ lat: coords[0], lng: coords[1], address: knownAddress });
      } else {
        setAddressFromCoords(coords);
      }
    },
    [ymaps, onChange, setAddressFromCoords]
  );

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        placePin([pos.coords.latitude, pos.coords.longitude]);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [placePin]);

  // Инициализация карты после загрузки API
  useEffect(() => {
    if (!ymaps || mapRef.current) return;

    const initial = value?.lat && value?.lng ? [value.lat, value.lng] : TASHKENT_CENTER;
    const map = new ymaps.Map(containerId, {
      center: initial,
      zoom: value?.lat ? 16 : 12,
      controls: ['zoomControl'],
    });
    map.behaviors.disable('scrollZoom');
    mapRef.current = map;

    if (value?.lat && value?.lng) {
      placePin([value.lat, value.lng], value.address);
    }

    map.events.add('click', (e) => {
      placePin(e.get('coords'));
    });

    return () => {
      map.destroy();
      mapRef.current = null;
      placemarkRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ymaps]);

  // Автоопределение геолокации при первом открытии, если адрес ещё не выбран
  useEffect(() => {
    if (ymaps && !value?.lat && !autoLocateTriedRef.current) {
      autoLocateTriedRef.current = true;
      handleLocateMe();
    }
  }, [ymaps, value?.lat, handleLocateMe]);

  // Свой поиск подсказок через геокодер Яндекса (не требует отдельного Suggest-ключа,
  // в отличие от родного виджета SuggestView)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const requestId = ++searchRequestRef.current;

    // Two characters are enough for useful local suggestions (e.g. "юн").
    if (!ymaps || query.trim().length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const q = query.trim();

    const toItems = (res) => {
      const items = [];
      res.geoObjects.each((obj) => {
        items.push({
          address: obj.getAddressLine(),
          coords: obj.geometry.getCoordinates(),
        });
      });
      return items;
    };

    debounceRef.current = setTimeout(() => {
      // Статичная область (примерно Ташкент и область) — не зависит от того,
      // успела ли карта отрендериться и посчитать свои реальные границы.
      // The suggest provider is designed for autocomplete. It also avoids a
      // geocoder request for every keystroke; coordinates are resolved on click.
      const search = typeof ymaps.suggest === 'function'
        ? ymaps.suggest(q, { results: 6, boundedBy: TASHKENT_BOUNDS })
          .then((items) => items.map((item) => ({
            address: item.displayName,
            query: item.value,
          })))
          .catch(() => ymaps.geocode(q, { results: 6, boundedBy: TASHKENT_BOUNDS }).then(toItems))
        : ymaps.geocode(q, { results: 6, boundedBy: TASHKENT_BOUNDS }).then(toItems);

      search
        .then((res) => {
          if (requestId !== searchRequestRef.current) return;
          const items = Array.isArray(res) ? res : toItems(res);
          if (items.length > 0) {
            setSuggestions(items);
            setSearching(false);
            return;
          }
          // Если в области Ташкента ничего не нашлось — ищем без ограничения региона.
          return ymaps.geocode(q, { results: 6 }).then((res2) => {
            if (requestId !== searchRequestRef.current) return;
            setSuggestions(toItems(res2));
            setSearching(false);
          });
        })
        .catch(() => {
          if (requestId !== searchRequestRef.current) return;
          setSuggestions([]);
          setSearching(false);
        });
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [query, ymaps]);

  const handleSelectSuggestion = (item) => {
    const complete = (coords, address) => {
      placePin(coords, address);
      setQuery('');
      setSuggestions([]);
      setShowSuggestions(false);
    };

    if (item.coords) {
      complete(item.coords, item.address);
      return;
    }

    setSearching(true);
    ymaps
      .geocode(item.query || item.address, { results: 1, boundedBy: TASHKENT_BOUNDS })
      .then((res) => {
        const obj = res.geoObjects.get(0);
        if (!obj) throw new Error('Address was not found');
        complete(obj.geometry.getCoordinates(), obj.getAddressLine());
      })
      .catch(() => setSuggestions([]))
      .finally(() => setSearching(false));
  };

  if (loadError) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 flex gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="text-sm text-[var(--muted-foreground)]">
          <p className="text-amber-500 font-medium mb-1">Карта недоступна</p>
          <p>
            Не задан ключ Yandex Maps API (<code className="text-xs bg-black/20 px-1 rounded">NEXT_PUBLIC_YANDEX_MAPS_API_KEY</code>).
            Получите бесплатный ключ на{' '}
            <a href="https://developer.tech.yandex.ru/services" target="_blank" rel="noopener noreferrer" className="underline text-[var(--gold)]">
              developer.tech.yandex.ru
            </a>{' '}
            и добавьте в .env.local.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Поиск адреса — свои подсказки на базе геокодера Яндекса */}
      {HAS_SUGGEST_KEY && <div className="relative mb-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)] pointer-events-none" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          type="text"
          placeholder="Найти улицу или район..."
          className="w-full pl-9 pr-8 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
        />
        {searching && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-[var(--muted-foreground)]" />
        )}
        {!searching && query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setSuggestions([]); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-[1001] top-full mt-1 w-full bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl overflow-hidden max-h-56 overflow-y-auto">
            {suggestions.map((item, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                className="w-full flex items-start gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--muted)] transition-colors border-b border-[var(--border)] last:border-b-0"
              >
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--gold)]" />
                <span className="line-clamp-2">{item.address}</span>
              </button>
            ))}
          </div>
        )}
      </div>}

      <div className="relative rounded-lg overflow-hidden border border-[var(--border)]" style={{ height: 240 }}>
        {!ymaps && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--muted)]">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--muted-foreground)]" />
          </div>
        )}
        <div id={containerId} style={{ height: '100%', width: '100%' }} />

        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating || !ymaps}
          className="absolute bottom-2 right-2 z-10 flex items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--card)] border border-[var(--border)] shadow-lg hover:border-[var(--gold)] transition-colors text-xs font-medium"
        >
          {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
          Моё местоположение
        </button>
      </div>

      <p className="text-xs text-[var(--muted-foreground)] mt-2">
        {value?.lat
          ? resolving
            ? 'Определяем адрес...'
            : value?.address || 'Адрес выбран'
          : locating
            ? 'Определяем ваше местоположение...'
            : 'Начните вводить адрес или отметьте точку на карте'}
      </p>
    </div>
  );
}
