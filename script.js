/* ============================================================================
   TripWise — Smart Travel Planner (Vanilla JavaScript SPA)
   Modules organized cleanly inside a single file for college submission & viva:
     1. Constants, Icons & Weather Code Mapping
     2. Central Application State
     3. LocalStorage Persistence Layer (with corrupted-data protection)
     4. Utility Helpers (Formatting, Timezone, Debounce, Overlap Check)
     5. API Layer (Open-Meteo Geocoding, Open-Meteo Weather, Frankfurter)
     6. Validation Layer
     7. Rendering Layer (Dynamic DOM Updates)
     8. Controllers / Business Logic (Trips, Itinerary, Search, Compare)
     9. Event Handling & Event Delegation
    10. App Initialization
   ============================================================================ */

"use strict";

/* ----------------------------------------------------------------------------
   1. CONSTANTS, ICONS & WEATHER CODE MAPPING
   ---------------------------------------------------------------------------- */

const STORAGE_KEY = "tripwise_app_state_v1";

const DEFAULT_CITY = {
  id: 2988507,
  name: "Paris",
  country: "France",
  countryCode: "FR",
  region: "Île-de-France",
  latitude: 48.8534,
  longitude: 2.3488,
  timezone: "Europe/Paris",
  population: 2138551
};

const COMPARE_PRESET = {
  a: DEFAULT_CITY,
  b: {
    id: 2643743,
    name: "London",
    country: "United Kingdom",
    countryCode: "GB",
    region: "England",
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: "Europe/London",
    population: 8961989
  }
};

const CURRENCIES = [
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF " },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "THB", name: "Thai Baht", symbol: "฿" },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM " },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp " },
  { code: "KRW", name: "South Korean Won", symbol: "₩" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$" },
  { code: "ZAR", name: "South African Rand", symbol: "R " },
  { code: "BRL", name: "Brazilian Real", symbol: "R$ " },
  { code: "MXN", name: "Mexican Peso", symbol: "MX$" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr " },
  { code: "NOK", name: "Norwegian Krone", symbol: "kr " },
  { code: "DKK", name: "Danish Krone", symbol: "kr " },
  { code: "PLN", name: "Polish Zloty", symbol: "zł " },
  { code: "TRY", name: "Turkish Lira", symbol: "₺" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥" }
];

// Maps country codes to default destination currency for auto-selection
const COUNTRY_CURRENCY_MAP = {
  IN: "INR", FR: "EUR", DE: "EUR", IT: "EUR", ES: "EUR", NL: "EUR", PT: "EUR",
  BE: "EUR", AT: "EUR", IE: "EUR", GR: "EUR", FI: "EUR", US: "USD", GB: "GBP",
  JP: "JPY", AU: "AUD", CA: "CAD", CH: "CHF", SG: "SGD", TH: "THB", MY: "MYR",
  ID: "IDR", KR: "KRW", NZ: "NZD", ZA: "ZAR", BR: "BRL", MX: "MXN", HK: "HKD",
  SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", TR: "TRY", CN: "CNY"
};

// Default fixed budget allocation across the 6 expense sections
const BUDGET_SECTIONS = [
  "Transportation",
  "Accommodation",
  "Food",
  "Activities",
  "Shopping",
  "Other"
];

function createDefaultCategoryBudgets() {
  return {
    Transportation: 5000,
    Accommodation: 18000,
    Food: 10000,
    Activities: 10000,
    Shopping: 5000,
    Other: 2000
  };
}

// Maps itinerary categories to budget analytics buckets (per project spec)
const BUDGET_CATEGORY_MAP = {
  Transport: "Transportation",
  Hotel: "Accommodation",
  Food: "Food",
  Sightseeing: "Activities",
  Adventure: "Activities",
  Shopping: "Shopping",
  Other: "Other"
};

const ACTIVITY_CATEGORIES = [
  "Sightseeing", "Food", "Shopping", "Adventure", "Transport", "Hotel", "Other"
];

// Reusable crisp SVG icons
const ICONS = {
  sun: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  cloudSun: `<svg viewBox="0 0 24 24"><path d="M12 2v2m-7.1.9 1.4 1.4M2 12h2m13-7.1-1.4 1.4"/><path d="M15.9 11.4a4 4 0 0 0-7.7-1.1"/><path d="M7 19h10a4 4 0 0 0 .8-7.9A5 5 0 0 0 8.2 12a3.5 3.5 0 0 0-1.2 7Z"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24"><path d="M7 19h10.5a4 4 0 0 0 .6-8A5.5 5.5 0 0 0 7.5 10.6 4 4 0 0 0 7 19Z"/></svg>`,
  fog: `<svg viewBox="0 0 24 24"><path d="M5 10h14M3 14h18M6 18h12M8 6h8"/></svg>`,
  rain: `<svg viewBox="0 0 24 24"><path d="M7 15h10.5a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-.4A3.7 3.7 0 0 0 7 15Z"/><path d="m9 18-1 3m5-3-1 3m5-3-1 3"/></svg>`,
  snow: `<svg viewBox="0 0 24 24"><path d="M7 14h10.5a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-.4A3.7 3.7 0 0 0 7 14Z"/><path d="M9 17h.01M12 19h.01M15 17h.01M12 16h.01"/></svg>`,
  storm: `<svg viewBox="0 0 24 24"><path d="M7 14h10.5a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-.4A3.7 3.7 0 0 0 7 14Z"/><path d="m13 14-3 5h3l-1 4 4-6h-3l1-3Z"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>`,
  map: `<svg viewBox="0 0 24 24"><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Zm0-15v15m6-12v15"/></svg>`,
  grip: `<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></svg>`,
  edit: `<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>`,
  copy: `<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  eye: `<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  alert: `<svg viewBox="0 0 24 24"><path d="m12 9v4m0 4h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>`,
  compass: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>`
};

/**
 * Converts Open-Meteo WMO weather interpretation codes to human label,
 * icon key, and CSS visual class.
 */
function getWeatherMeta(code) {
  if (code === 0) return { label: "Clear sky", icon: "sun", cls: "weather-clear" };
  if (code === 1) return { label: "Mainly clear", icon: "sun", cls: "weather-clear" };
  if (code === 2) return { label: "Partly cloudy", icon: "cloudSun", cls: "weather-cloudy" };
  if (code === 3) return { label: "Overcast", icon: "cloud", cls: "weather-cloudy" };
  if (code === 45 || code === 48) return { label: "Foggy", icon: "fog", cls: "weather-cloudy" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: "rain", cls: "weather-rain" };
  if (code >= 61 && code <= 67) return { label: "Rain", icon: "rain", cls: "weather-rain" };
  if (code >= 71 && code <= 77) return { label: "Snowfall", icon: "snow", cls: "weather-snow" };
  if (code >= 80 && code <= 82) return { label: "Rain showers", icon: "rain", cls: "weather-rain" };
  if (code === 85 || code === 86) return { label: "Snow showers", icon: "snow", cls: "weather-snow" };
  if (code >= 95 && code <= 99) return { label: "Thunderstorm", icon: "storm", cls: "weather-storm" };
  return { label: "Variable", icon: "cloudSun", cls: "weather-cloudy" };
}

/* ----------------------------------------------------------------------------
   2. CENTRAL APPLICATION STATE
   ---------------------------------------------------------------------------- */

const state = {
  // Navigation & UI state
  currentView: "dashboard",
  theme: "light",
  tempUnit: "C",
  baseCurrency: "INR",
  mapOpen: false,
  activeModal: null,
  confirmCallback: null,
  detailActivityId: null,
  tripFormDestinations: [],

  // Remote API data (non-editable by user, refreshed via API calls)
  selectedDestination: null,
  weather: null,
  weatherUpdatedAt: null,
  currency: {
    amount: 50000,
    from: "INR",
    to: "EUR",
    rate: null,
    converted: null,
    date: null
  },
  searchResults: [],
  searchQuery: "",

  // Comparison slots (independent loading & error states)
  compare: {
    a: { destination: null, weather: null, rateToBase: null, currencyCode: "EUR", loading: false, error: null },
    b: { destination: null, weather: null, rateToBase: null, currencyCode: "GBP", loading: false, error: null }
  },

  // User-created persisted data (saved in LocalStorage)
  // Standalone itineraries live independently from Saved Trips
  itineraries: [],
  // Standalone Dashboard budget & daily spending log
  budget: {
    total: 50000,
    currency: "INR",
    categories: createDefaultCategoryBudgets(),
    dailyLog: []
  },
  trips: [],
  activeTripId: null,
  favourites: [],

  // Itinerary filter & sort state
  filters: {
    date: "all",
    status: "all",
    category: "all",
    search: "",
    sort: "timeAsc"
  },
  tripsFilter: {
    search: "",
    sort: "updated"
  },

  // Loading & error tracking
  loading: {
    globalCount: 0,
    search: false,
    weather: false,
    currency: false
  },
  errors: {
    search: null,
    weather: null,
    currency: null
  }
};

// Active AbortControllers for request cancellation on debounced searches
const controllers = {
  headerSearch: null,
  pageSearch: null,
  compareA: null,
  compareB: null
};

let localClockInterval = null;
let draggedActivityId = null;

/* ----------------------------------------------------------------------------
   3. LOCALSTORAGE PERSISTENCE LAYER
   ---------------------------------------------------------------------------- */

/**
 * Safely reads persisted data from LocalStorage.
 * Recovers gracefully if stored JSON is missing, corrupted, or malformed.
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid storage format");
    }

    if (parsed.theme === "light" || parsed.theme === "dark") {
      state.theme = parsed.theme;
    }
    if (parsed.tempUnit === "C" || parsed.tempUnit === "F") {
      state.tempUnit = parsed.tempUnit;
    }
    if (typeof parsed.baseCurrency === "string" && CURRENCIES.some(c => c.code === parsed.baseCurrency)) {
      state.baseCurrency = parsed.baseCurrency;
      state.currency.from = parsed.baseCurrency;
    }
    if (Array.isArray(parsed.trips)) {
      state.trips = parsed.trips.filter(isValidTripObject);
    }
    // Load standalone itineraries (or migrate legacy trip.activities once)
    if (Array.isArray(parsed.itineraries)) {
      state.itineraries = parsed.itineraries.filter(isValidItineraryItem).map(normalizeItineraryItem);
    } else if (state.trips.length > 0) {
      const migrated = [];
      state.trips.forEach(trip => {
        if (Array.isArray(trip.activities)) {
          trip.activities.forEach(act => {
            migrated.push(
              normalizeItineraryItem({
                ...act,
                city: act.city || trip.destinations?.[0]?.name || "",
                estimatedCost: act.estimatedCost ?? act.cost ?? 0,
                spentCost: act.spentCost ?? 0,
                completed: Boolean(act.completed),
                currency: act.currency || trip.currency || state.baseCurrency
              })
            );
          });
        }
      });
      state.itineraries = migrated;
    }
    // Load standalone Dashboard budget & daily log
    if (parsed.budget && typeof parsed.budget === "object") {
      const total = Number(parsed.budget.total);
      const defaults = createDefaultCategoryBudgets();
      const loadedCats = {};
      BUDGET_SECTIONS.forEach(sec => {
        const val = Number(parsed.budget.categories?.[sec]);
        loadedCats[sec] =
          parsed.budget.categories && Object.prototype.hasOwnProperty.call(parsed.budget.categories, sec) && !Number.isNaN(val) && val >= 0
            ? val
            : defaults[sec];
      });
      state.budget = {
        total: !Number.isNaN(total) && total > 0 ? total : 50000,
        currency: CURRENCIES.some(c => c.code === parsed.budget.currency) ? parsed.budget.currency : state.baseCurrency,
        categories: loadedCats,
        dailyLog: Array.isArray(parsed.budget.dailyLog)
          ? parsed.budget.dailyLog.filter(e => e && typeof e.id === "string" && Number(e.amount) > 0)
          : []
      };
    } else {
      state.budget.currency = state.baseCurrency;
      state.budget.categories = createDefaultCategoryBudgets();
    }
    if (typeof parsed.activeTripId === "string" && state.trips.some(t => t.id === parsed.activeTripId)) {
      state.activeTripId = parsed.activeTripId;
    } else if (state.trips.length > 0) {
      state.activeTripId = state.trips[0].id;
    }
    if (Array.isArray(parsed.favourites)) {
      state.favourites = parsed.favourites.filter(isValidDestinationObject);
    }
    if (parsed.lastDestination && isValidDestinationObject(parsed.lastDestination)) {
      state.selectedDestination = parsed.lastDestination;
    }
  } catch (err) {
    console.warn("TripWise: LocalStorage data was corrupted and has been reset.", err);
    localStorage.removeItem(STORAGE_KEY);
    showToast("Saved data was corrupted and safely reset.", "warning");
  }
}

function isValidDestinationObject(obj) {
  return (
    obj &&
    typeof obj === "object" &&
    typeof obj.name === "string" &&
    typeof obj.latitude === "number" &&
    typeof obj.longitude === "number"
  );
}

function isValidTripObject(trip) {
  return (
    trip &&
    typeof trip === "object" &&
    typeof trip.id === "string" &&
    typeof trip.name === "string"
  );
}

function isValidItineraryItem(item) {
  return (
    item &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.date === "string"
  );
}

function normalizeItineraryItem(item) {
  const est = Number(item.estimatedCost ?? item.cost ?? 0);
  const spent = Number(item.spentCost ?? 0);
  return {
    id: item.id,
    title: item.title,
    city: item.city || "",
    date: item.date,
    startTime: item.startTime || "09:00",
    endTime: item.endTime || "10:00",
    location: item.location || "",
    category: item.category || "Sightseeing",
    estimatedCost: Number.isNaN(est) || est < 0 ? 0 : est,
    spentCost: Number.isNaN(spent) || spent < 0 ? 0 : spent,
    completed: Boolean(item.completed),
    currency: item.currency || state.budget.currency || state.baseCurrency,
    notes: item.notes || ""
  };
}

function saveToStorage() {
  try {
    const payload = {
      theme: state.theme,
      tempUnit: state.tempUnit,
      baseCurrency: state.baseCurrency,
      itineraries: state.itineraries,
      budget: state.budget,
      trips: state.trips,
      activeTripId: state.activeTripId,
      favourites: state.favourites,
      lastDestination: state.selectedDestination
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.error("TripWise: Failed to save to LocalStorage", err);
    showToast("Could not save data — browser storage may be full.", "error");
  }
}

/* ----------------------------------------------------------------------------
   4. UTILITY HELPERS
   ---------------------------------------------------------------------------- */

function generateId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** Escapes HTML special characters to prevent XSS when inserting API/user strings */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function debounce(fn, delay = 400) {
  let timerId = null;
  return function debounced(...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}

function getCurrencySymbol(code) {
  return CURRENCIES.find(c => c.code === code)?.symbol || `${code} `;
}

function getCurrencyForCountry(countryCode) {
  return COUNTRY_CURRENCY_MAP[countryCode] || "USD";
}

function formatMoney(amount, currencyCode = state.baseCurrency) {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: num >= 1000 ? 0 : 2
    }).format(num);
  } catch {
    return `${getCurrencySymbol(currencyCode)}${num.toFixed(2)}`;
  }
}

function formatTemp(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(Number(celsius))) return "—";
  if (state.tempUnit === "F") {
    return `${Math.round((Number(celsius) * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(Number(celsius))}°C`;
}

function formatPopulation(pop) {
  if (!pop || Number.isNaN(Number(pop))) return "N/A";
  const num = Number(pop);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
}

function formatLocalTime(timezone, includeDate = false) {
  try {
    const opts = includeDate
      ? { timeZone: timezone, weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }
      : { timeZone: timezone, hour: "2-digit", minute: "2-digit", second: "2-digit" };
    return new Intl.DateTimeFormat("en-US", opts).format(new Date());
  } catch {
    return "Unavailable";
  }
}

function formatIsoTime(isoString) {
  if (!isoString) return "—";
  const timePart = isoString.split("T")[1];
  if (!timePart) return isoString;
  const [h, m] = timePart.split(":");
  return formatTime12(`${h}:${m}`);
}

function formatTime12(time24) {
  if (!time24 || !time24.includes(":")) return time24 || "—";
  let [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${period}`;
}

function formatDateReadable(dateStr) {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function getDayName(dateStr, index) {
  if (index === 0) return "Today";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short" });
}

function getShortDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getTodayIso(offsetDays = 0) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getTripDayCount(trip) {
  if (!trip?.startDate || !trip?.endDate) return 1;
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diff);
}

function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Returns an array of conflicting activities on the same date.
 * Two intervals [s1, e1) and [s2, e2) overlap iff s1 < e2 && s2 < e1.
 */
function findOverlapsForActivity(activities, candidate, ignoreId = null) {
  if (!candidate.date || !candidate.startTime || !candidate.endTime) return [];
  const cStart = timeToMinutes(candidate.startTime);
  const cEnd = timeToMinutes(candidate.endTime);
  if (cEnd <= cStart) return [];

  return activities.filter(act => {
    if (act.id === ignoreId || act.date !== candidate.date) return false;
    const aStart = timeToMinutes(act.startTime);
    const aEnd = timeToMinutes(act.endTime);
    return cStart < aEnd && aStart < cEnd;
  });
}

/** Returns a Set of activity IDs that overlap with any other activity in the trip */
function getAllConflictIds(activities) {
  const conflictIds = new Set();
  for (let i = 0; i < activities.length; i++) {
    for (let j = i + 1; j < activities.length; j++) {
      const a = activities[i];
      const b = activities[j];
      if (a.date !== b.date) continue;
      if (timeToMinutes(a.startTime) < timeToMinutes(b.endTime) &&
          timeToMinutes(b.startTime) < timeToMinutes(a.endTime)) {
        conflictIds.add(a.id);
        conflictIds.add(b.id);
      }
    }
  }
  return conflictIds;
}

function getActiveTrip() {
  return state.trips.find(t => t.id === state.activeTripId) || null;
}

function isFavourite(dest) {
  if (!dest) return false;
  return state.favourites.some(
    f => Math.abs(f.latitude - dest.latitude) < 0.01 && Math.abs(f.longitude - dest.longitude) < 0.01
  );
}

function downloadJsonFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function setGlobalBusy(delta) {
  state.loading.globalCount = Math.max(0, state.loading.globalCount + delta);
  const el = document.getElementById("global-loading");
  if (el) el.classList.toggle("hidden", state.loading.globalCount === 0);
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "opacity 200ms ease, transform 200ms ease";
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

/* ----------------------------------------------------------------------------
   5. API LAYER (async/await + fetch + AbortController)
   ---------------------------------------------------------------------------- */

/**
 * Fetches matching cities from Open-Meteo Geocoding API.
 * Supports request cancellation via AbortSignal so stale requests don't overwrite newer ones.
 */
async function fetchDestinations(query, signal) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Geocoding service error (${res.status})`);
  }
  const data = await res.json();
  if (!Array.isArray(data.results)) return [];

  return data.results.map(item => ({
    id: item.id,
    name: item.name,
    country: item.country || "Unknown",
    countryCode: item.country_code || "",
    region: item.admin1 || item.admin2 || "",
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    timezone: item.timezone || "UTC",
    population: item.population || null
  }));
}

/**
 * Fetches current weather, hourly rain probability, and 7-day forecast
 * from Open-Meteo Weather API.
 */
async function fetchWeather(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation` +
    `&hourly=precipitation_probability` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Weather service error (${res.status})`);
  }
  const data = await res.json();
  if (!data.current || !data.daily) {
    throw new Error("Incomplete weather data received.");
  }

  // Match current hour rain probability from hourly array
  let rainProb = data.daily.precipitation_probability_max?.[0] ?? 0;
  if (data.hourly?.time && data.hourly?.precipitation_probability && data.current.time) {
    const hourKey = data.current.time.slice(0, 13);
    const idx = data.hourly.time.findIndex(t => t.startsWith(hourKey));
    if (idx !== -1 && data.hourly.precipitation_probability[idx] != null) {
      rainProb = data.hourly.precipitation_probability[idx];
    }
  }

  const daily = data.daily.time.map((dateStr, i) => ({
    date: dateStr,
    code: data.daily.weather_code[i],
    maxTemp: data.daily.temperature_2m_max[i],
    minTemp: data.daily.temperature_2m_min[i],
    rainProb: data.daily.precipitation_probability_max[i] ?? 0,
    sunrise: data.daily.sunrise[i],
    sunset: data.daily.sunset[i]
  }));

  return {
    timezone: data.timezone,
    current: {
      temp: data.current.temperature_2m,
      feelsLike: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      windSpeed: data.current.wind_speed_10m,
      code: data.current.weather_code,
      rainProb,
      sunrise: data.daily.sunrise[0],
      sunset: data.daily.sunset[0]
    },
    daily
  };
}

/**
 * Fetches live exchange rate from Frankfurter API (no API key needed).
 */
async function fetchExchangeRate(from, to) {
  if (from === to) {
    return { rate: 1, date: getTodayIso(), from, to };
  }
  const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Currency API error (${res.status})`);
  }
  const data = await res.json();
  const rate = data.rates?.[to];
  if (typeof rate !== "number") {
    throw new Error(`Rate unavailable for ${from} → ${to}.`);
  }
  return { rate, date: data.date || getTodayIso(), from, to };
}

/* ----------------------------------------------------------------------------
   6. VALIDATION LAYER
   ---------------------------------------------------------------------------- */

function validateCurrencyForm(amountStr, from, to) {
  const errors = {};
  const trimmed = String(amountStr).trim();
  const amount = Number(trimmed);

  if (!trimmed) {
    errors.amount = "Amount is required.";
  } else if (Number.isNaN(amount)) {
    errors.amount = "Amount must be a valid number.";
  } else if (amount <= 0) {
    errors.amount = "Amount must be greater than zero.";
  }

  if (!from || !to) {
    errors.pair = "Please select both source and destination currencies.";
  } else if (from === to) {
    errors.pair = "Source and destination currencies must be different.";
  }

  return { valid: Object.keys(errors).length === 0, errors, amount };
}

function validateActivityForm(data) {
  const errors = {};
  if (!data.title.trim()) errors.title = "Activity title is required.";
  if (!data.date) errors.date = "Date is required.";
  if (!data.startTime) errors.startTime = "Start time is required.";
  if (!data.endTime) errors.endTime = "End time is required.";
  if (data.startTime && data.endTime && timeToMinutes(data.endTime) <= timeToMinutes(data.startTime)) {
    errors.endTime = "End time must be after start time.";
  }
  if (!data.location.trim()) errors.location = "Location cannot be empty.";
  if (data.costRaw !== "" && (Number.isNaN(Number(data.costRaw)) || Number(data.costRaw) < 0)) {
    errors.cost = "Estimated budget cannot be negative.";
  }
  if (data.spentRaw !== "" && (Number.isNaN(Number(data.spentRaw)) || Number(data.spentRaw) < 0)) {
    errors.spent = "Budget spent cannot be negative.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

function validateTripForm(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = "Trip name is required.";
  if (!data.startDate) errors.startDate = "Start date is required.";
  if (!data.endDate) errors.endDate = "End date is required.";
  if (data.startDate && data.endDate && data.endDate < data.startDate) {
    errors.endDate = "End date cannot be before start date.";
  }
  const budget = Number(data.budgetRaw);
  if (data.budgetRaw === "" || Number.isNaN(budget) || budget <= 0) {
    errors.budget = "Enter a valid budget greater than zero.";
  }
  if (!data.currency) errors.currency = "Currency is required.";
  return { valid: Object.keys(errors).length === 0, errors, budget };
}

/* ----------------------------------------------------------------------------
   7. RENDERING LAYER (Dynamic DOM Updates)
   ---------------------------------------------------------------------------- */

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
}

function populateCurrencySelects() {
  const optionsHtml = CURRENCIES.map(
    c => `<option value="${c.code}">${c.code} — ${escapeHtml(c.name)}</option>`
  ).join("");

  ["conv-from", "conv-to", "trip-currency", "settings-base-currency", "budget-currency-select"].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) sel.innerHTML = optionsHtml;
  });

  document.getElementById("conv-from").value = state.currency.from;
  document.getElementById("conv-to").value = state.currency.to;
  document.getElementById("settings-base-currency").value = state.baseCurrency;
  document.getElementById("budget-currency-select").value = state.budget.currency;
}

function renderAll() {
  applyTheme();
  renderHeaderAndSidebar();
  renderDashboard();
  renderSearchPage();
  renderTripsPage();
  renderComparePage();
  renderItineraryPage();
  renderSettingsPage();
}

function renderHeaderAndSidebar() {
  // Nav badge counts (Trips and Standalone Itinerary are tracked separately)
  const activeTrip = getActiveTrip();
  document.getElementById("nav-trips-count").textContent = state.trips.length;
  document.getElementById("nav-activities-count").textContent = state.itineraries.length;

  // Sidebar quick itinerary / trip summary card
  const tripBox = document.getElementById("sidebar-active-trip");
  const totalBudget = Number(state.budget.total) || 0;
  const totalSpent = getCombinedBudgetTotals().totalSpent;
  const completedCount = state.itineraries.filter(i => i.completed).length;

  if (state.itineraries.length > 0 || activeTrip) {
    tripBox.innerHTML = `
      <div class="sidebar-card-title">${escapeHtml(activeTrip ? activeTrip.name : "Today's Travel Budget")}</div>
      <div class="sidebar-card-meta">${completedCount}/${state.itineraries.length} itinerary done</div>
      <div class="progress-track"><div class="progress-fill ${totalSpent > totalBudget ? "is-over" : ""}" style="width:${Math.min(100, Math.round((totalSpent / (totalBudget || 1)) * 100))}%"></div></div>
      <div class="meta-text" style="margin-top:6px;">${formatMoney(totalSpent, state.budget.currency)} / ${formatMoney(totalBudget, state.budget.currency)}</div>
    `;
  } else {
    tripBox.innerHTML = `
      <div class="sidebar-card-title">Start Planning</div>
      <div class="sidebar-card-meta">Add itinerary stops or log daily spending right from the dashboard.</div>
      <button class="btn btn-primary btn-sm btn-full" type="button" data-action="open-add-activity">+ Add Itinerary</button>
    `;
  }

  // Sidebar favourites quick chips
  const favWrap = document.getElementById("sidebar-favourites-list");
  if (state.favourites.length === 0) {
    favWrap.innerHTML = `<span class="meta-text" style="padding:0 6px;">Star a city to pin it here.</span>`;
  } else {
    favWrap.innerHTML = state.favourites
      .map(
        (f, i) =>
          `<button class="chip" type="button" data-action="select-favourite" data-fav-index="${i}">${escapeHtml(f.name)}</button>`
      )
      .join("");
  }

  // Active nav highlight (sidebar + mobile bottom nav)
  document.querySelectorAll(".nav-item, .bottom-nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === state.currentView);
  });
}

/* --- Dashboard View --- */
function renderDashboard() {
  renderDashboardHero();
  renderWeatherSection();
  renderCurrencyResult();
  renderBudgetCard();
  renderItineraryPreview();
  if (state.mapOpen) renderMapEmbed();
}

function renderDashboardHero() {
  const hero = document.getElementById("dashboard-hero");
  const d = state.selectedDestination;

  if (!d) {
    hero.innerHTML = `
      <div class="state-box">
        <div class="state-icon">${ICONS.compass}</div>
        <div class="state-title">Where are you heading next?</div>
        <div class="state-desc">Search any city in the top bar or pick a popular destination below to load live weather, local time, and currency rates.</div>
        <div class="chip-list" data-quick-cities>
          <button class="chip" type="button" data-quick-city="Paris">Paris</button>
          <button class="chip" type="button" data-quick-city="London">London</button>
          <button class="chip" type="button" data-quick-city="Tokyo">Tokyo</button>
          <button class="chip" type="button" data-quick-city="Mumbai">Mumbai</button>
        </div>
      </div>`;
    return;
  }

  const fav = isFavourite(d);
  const activeTrip = getActiveTrip();
  const tripDests = activeTrip?.destinations || [];
  const switcherHtml =
    tripDests.length > 1
      ? `<div class="dest-switcher">
           <span class="meta-text">Trip stops:</span>
           ${tripDests
             .map(
               (td, idx) =>
                 `<button class="chip ${td.name === d.name && td.country === d.country ? "active" : ""}" type="button" data-action="select-trip-dest" data-dest-index="${idx}">${escapeHtml(td.name)}</button>`
             )
             .join("")}
         </div>`
      : "";

  hero.innerHTML = `
    <div class="hero-top">
      <div>
        <div class="hero-city-line">
          <h2 class="hero-city">${escapeHtml(d.name)}</h2>
          <button class="icon-btn ${fav ? "fav-active" : ""}" type="button" data-action="toggle-favourite" title="${fav ? "Remove from favourites" : "Add to favourites"}" aria-label="Toggle favourite destination">
            ${ICONS.star}
          </button>
        </div>
        <p class="hero-region">${escapeHtml([d.region, d.country].filter(Boolean).join(", "))}</p>
        ${switcherHtml}
      </div>

      <div class="hero-time-box">
        <div id="live-local-time" class="hero-time">${escapeHtml(formatLocalTime(d.timezone))}</div>
        <div class="hero-tz">${escapeHtml(d.timezone)}</div>
      </div>
    </div>

    <div class="hero-meta-grid">
      <div class="hero-meta-item">
        <span class="hero-meta-label">Coordinates</span>
        <span class="hero-meta-value mono">${d.latitude.toFixed(3)}°, ${d.longitude.toFixed(3)}°</span>
      </div>
      <div class="hero-meta-item">
        <span class="hero-meta-label">Country</span>
        <span class="hero-meta-value">${escapeHtml(d.country)}</span>
      </div>
      <div class="hero-meta-item">
        <span class="hero-meta-label">Population</span>
        <span class="hero-meta-value">${formatPopulation(d.population)}</span>
      </div>
      <div class="hero-meta-item">
        <span class="hero-meta-label">Local Currency</span>
        <span class="hero-meta-value">${getCurrencyForCountry(d.countryCode)}</span>
      </div>
    </div>

    <div class="hero-actions">
      <button class="btn btn-secondary btn-sm" type="button" data-action="toggle-map">
        ${ICONS.map}
        <span>${state.mapOpen ? "Hide Map" : "Show Map"}</span>
      </button>
      <button class="btn btn-secondary btn-sm" type="button" data-action="compare-current">
        <span>Compare City</span>
      </button>
      <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-weather">
        ${ICONS.refresh}
        <span>Refresh Weather</span>
      </button>
      <button class="btn btn-ghost btn-sm" type="button" data-action="add-current-to-trip">
        + Save to Active Trip
      </button>
    </div>
  `;
}

function renderMapEmbed() {
  const wrap = document.getElementById("map-frame-wrap");
  const sub = document.getElementById("map-subtitle");
  const d = state.selectedDestination;
  if (!d) return;

  const delta = 0.08;
  const bbox = `${(d.longitude - delta).toFixed(4)},${(d.latitude - delta).toFixed(4)},${(d.longitude + delta).toFixed(4)},${(d.latitude + delta).toFixed(4)}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${d.latitude.toFixed(4)},${d.longitude.toFixed(4)}`;
  sub.textContent = `${d.name}, ${d.country} (${d.latitude.toFixed(3)}, ${d.longitude.toFixed(3)})`;
  wrap.innerHTML = `<iframe title="Map of ${escapeHtml(d.name)}" src="${src}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
}

function renderWeatherSection() {
  const card = document.getElementById("weather-current-card");
  const forecastWrap = document.getElementById("forecast-container");
  const suggestionsWrap = document.getElementById("weather-suggestions");
  const updatedEl = document.getElementById("weather-updated-at");

  // Reset weather condition theme classes
  card.className = "card weather-card";

  if (state.loading.weather) {
    card.innerHTML = `
      <div class="stack-gap">
        <div class="skeleton skeleton-line short"></div>
        <div class="skeleton skeleton-block"></div>
        <div class="skeleton skeleton-line med"></div>
      </div>`;
    forecastWrap.innerHTML = Array(7)
      .fill(`<div class="forecast-card"><div class="skeleton skeleton-line short"></div><div class="skeleton" style="height:34px;width:34px;border-radius:50%;"></div><div class="skeleton skeleton-line"></div></div>`)
      .join("");
    suggestionsWrap.classList.add("hidden");
    updatedEl.textContent = "Loading forecast...";
    return;
  }

  if (state.errors.weather) {
    card.innerHTML = `
      <div class="state-box is-error">
        <div class="state-icon">${ICONS.alert}</div>
        <div class="state-title">Weather information could not be loaded</div>
        <div class="state-desc">${escapeHtml(state.errors.weather)}</div>
        <button class="btn btn-primary btn-sm" type="button" data-action="refresh-weather">Retry Weather</button>
      </div>`;
    forecastWrap.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box compact is-error">
          <div class="state-desc">7-day forecast unavailable. Click retry above to reload.</div>
        </div>
      </div>`;
    suggestionsWrap.classList.add("hidden");
    updatedEl.textContent = "";
    return;
  }

  if (!state.weather) {
    card.innerHTML = `<div class="state-box compact"><div class="state-desc">Select a destination to view live weather.</div></div>`;
    forecastWrap.innerHTML = "";
    suggestionsWrap.classList.add("hidden");
    updatedEl.textContent = "";
    return;
  }

  const c = state.weather.current;
  const meta = getWeatherMeta(c.code);
  card.classList.add(meta.cls);

  card.innerHTML = `
    <div class="card-header">
      <div>
        <h2 class="card-title">Current Weather</h2>
        <p class="card-subtitle">${escapeHtml(state.selectedDestination?.name || "")} • Open-Meteo weather data</p>
      </div>
    </div>

    <div class="weather-main-row">
      <div class="weather-temp-group">
        <div class="weather-icon-big" aria-hidden="true">${ICONS[meta.icon]}</div>
        <div>
          <div class="weather-temp">${formatTemp(c.temp)}</div>
          <div class="weather-condition">${escapeHtml(meta.label)}</div>
          <div class="weather-feels">Feels like ${formatTemp(c.feelsLike)}</div>
        </div>
      </div>
    </div>

    <div class="weather-metrics">
      <div class="metric-box">
        <div class="metric-label">Wind</div>
        <div class="metric-value">${Math.round(c.windSpeed)} km/h</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Humidity</div>
        <div class="metric-value">${c.humidity}%</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Rain Chance</div>
        <div class="metric-value">${c.rainProb}%</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Sunrise</div>
        <div class="metric-value">${formatIsoTime(c.sunrise)}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Sunset</div>
        <div class="metric-value">${formatIsoTime(c.sunset)}</div>
      </div>
    </div>
  `;

  // Smart weather-based travel suggestions
  const tips = buildWeatherSuggestions(c);
  suggestionsWrap.classList.remove("hidden");
  suggestionsWrap.innerHTML = `
    <strong style="font-size:13px;">Smart Travel Suggestions</strong>
    <div class="suggestions-list">
      ${tips.map(t => `<span class="suggestion-pill">${escapeHtml(t)}</span>`).join("")}
    </div>
  `;

  // 7-day forecast strip
  forecastWrap.innerHTML = state.weather.daily
    .map((day, idx) => {
      const dm = getWeatherMeta(day.code);
      return `
        <article class="forecast-card ${idx === 0 ? "is-today" : ""}">
          <div class="forecast-day">${getDayName(day.date, idx)}</div>
          <div class="forecast-date">${getShortDate(day.date)}</div>
          <div class="forecast-icon" aria-hidden="true">${ICONS[dm.icon]}</div>
          <div class="forecast-label">${escapeHtml(dm.label)}</div>
          <div class="forecast-temps">
            <span>${formatTemp(day.maxTemp)}</span>
            <span class="temp-low">${formatTemp(day.minTemp)}</span>
          </div>
          <div class="forecast-rain">${day.rainProb}% rain</div>
        </article>`;
    })
    .join("");

  updatedEl.textContent = state.weatherUpdatedAt ? `Updated ${state.weatherUpdatedAt}` : "";
}

function buildWeatherSuggestions(current) {
  const tips = [];
  if (current.rainProb >= 40 || (current.code >= 51 && current.code <= 82)) {
    tips.push("Carry a compact umbrella or rain jacket");
    tips.push("Keep museums or indoor cafes ready as backups");
  }
  if (current.temp <= 10) {
    tips.push("Pack warm layers, gloves, and a wool scarf");
  } else if (current.temp >= 30) {
    tips.push("Stay hydrated and schedule sightseeing early/late");
    tips.push("Bring sunglasses and SPF 50 sunscreen");
  } else {
    tips.push("Comfortable weather for walking tours");
  }
  if (current.windSpeed >= 25) {
    tips.push("Expect breezy conditions near open spots");
  }
  if (current.code >= 95) {
    tips.push("Avoid exposed viewpoints during thunderstorm alerts");
  }
  return tips;
}

function renderCurrencyResult() {
  const box = document.getElementById("conv-result");
  const btn = document.getElementById("conv-submit-btn");
  const label = btn.querySelector(".btn-label");

  btn.disabled = state.loading.currency;
  label.textContent = state.loading.currency ? "Calculating exchange rate..." : "Convert Currency";

  if (state.loading.currency) {
    box.innerHTML = `<div class="stack-gap" style="gap:8px;"><div class="skeleton skeleton-line med"></div><div class="skeleton skeleton-line short"></div></div>`;
    return;
  }

  if (state.errors.currency) {
    box.innerHTML = `
      <div class="state-box compact is-error" style="padding:6px 0;">
        <div class="state-desc" style="color:var(--danger);">${escapeHtml(state.errors.currency)}</div>
        <button class="btn btn-secondary btn-sm" type="button" data-action="retry-currency">Retry</button>
      </div>`;
    return;
  }

  if (state.currency.converted !== null && state.currency.rate !== null) {
    box.innerHTML = `
      <div class="meta-text">${formatMoney(state.currency.amount, state.currency.from)} equals</div>
      <div class="conv-result-amount">${formatMoney(state.currency.converted, state.currency.to)}</div>
      <div class="conv-result-meta">1 ${state.currency.from} = ${state.currency.rate.toFixed(4)} ${state.currency.to} &bull; Updated ${escapeHtml(state.currency.date)}</div>
    `;
  } else {
    box.innerHTML = `<span class="meta-text">Enter an amount and click Convert Currency to see live rates.</span>`;
  }
}

function getCombinedBudgetTotals() {
  const today = getTodayIso();
  const loggedSpent = state.budget.dailyLog.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const loggedToday = state.budget.dailyLog
    .filter(e => e.date === today)
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const itinSpent = state.itineraries.reduce((sum, a) => sum + (Number(a.spentCost) || 0), 0);
  const itinSpentToday = state.itineraries
    .filter(a => a.date === today)
    .reduce((sum, a) => sum + (Number(a.spentCost) || 0), 0);
  const itinEstimated = state.itineraries.reduce((sum, a) => sum + (Number(a.estimatedCost) || 0), 0);

  return {
    loggedSpent,
    loggedToday,
    itinSpent,
    itinSpentToday,
    itinEstimated,
    spentToday: loggedToday + itinSpentToday,
    totalSpent: loggedSpent + itinSpent
  };
}

function renderBudgetCard() {
  const box = document.getElementById("dashboard-budget-card");
  const cur = state.budget.currency;
  const totalBudget = Number(state.budget.total) || 0;
  const totals = getCombinedBudgetTotals();
  const remaining = totalBudget - totals.totalSpent;
  const pct = totalBudget > 0 ? Math.round((totals.totalSpent / totalBudget) * 100) : 0;
  const barClass = pct > 100 ? "is-over" : pct >= 80 ? "is-warn" : "";

  // Group spent amounts into category buckets (daily logged spend + itinerary actual spend)
  const buckets = {
    Transportation: 0,
    Accommodation: 0,
    Food: 0,
    Activities: 0,
    Shopping: 0,
    Other: 0
  };
  state.budget.dailyLog.forEach(entry => {
    const key = BUDGET_CATEGORY_MAP[entry.category] || "Other";
    buckets[key] += Number(entry.amount) || 0;
  });
  state.itineraries.forEach(item => {
    const key = BUDGET_CATEGORY_MAP[item.category] || "Other";
    buckets[key] += Number(item.spentCost) || 0;
  });

  const recentEntries = [...state.budget.dailyLog]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 3);

  box.innerHTML = `
    <div class="card-header">
      <div>
        <h2 class="card-title">Budget Summary</h2>
        <p class="card-subtitle">Track daily spending &amp; completed itinerary costs</p>
      </div>
      <button class="btn btn-secondary btn-sm" type="button" data-action="open-budget-modal">Manage Budget</button>
    </div>

    <div class="budget-stats-row">
      <div class="budget-stat">
        <div class="budget-stat-label">Total Budget</div>
        <div class="budget-stat-value">${formatMoney(totalBudget, cur)}</div>
      </div>
      <div class="budget-stat">
        <div class="budget-stat-label">Spent Today</div>
        <div class="budget-stat-value">${formatMoney(totals.spentToday, cur)}</div>
      </div>
      <div class="budget-stat">
        <div class="budget-stat-label">Total Spent</div>
        <div class="budget-stat-value">${formatMoney(totals.totalSpent, cur)}</div>
      </div>
      <div class="budget-stat">
        <div class="budget-stat-label">Remaining</div>
        <div class="budget-stat-value ${remaining < 0 ? "is-over" : "is-ok"}">${formatMoney(remaining, cur)}</div>
      </div>
    </div>

    <div class="meta-text" style="margin-bottom:10px;">
      Logged daily spend: <strong>${formatMoney(totals.loggedSpent, cur)}</strong> &bull;
      Itinerary spent: <strong>${formatMoney(totals.itinSpent, cur)}</strong>
    </div>

    <div class="progress-header">
      <span>Budget Used</span>
      <span>${pct}% ${pct > 100 ? "(Over budget)" : ""}</span>
    </div>
    <div class="progress-track">
      <div class="progress-fill ${barClass}" style="width:${Math.min(100, pct)}%"></div>
    </div>

    <div class="section-heading-row" style="margin:14px 0 6px;">
      <strong style="font-size:12.5px;">Section Budgets (Updated from Itinerary &amp; Quick Log)</strong>
      <button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:12px;" type="button" data-action="open-budget-modal">Fix Amounts</button>
    </div>

    <div class="cat-bars" style="margin-top:4px;">
      ${BUDGET_SECTIONS
        .map(label => {
          const spentAmt = buckets[label] || 0;
          const limitAmt = Number(state.budget.categories?.[label]) || 0;
          const catPct = limitAmt > 0 ? Math.round((spentAmt / limitAmt) * 100) : spentAmt > 0 ? 100 : 0;
          const catLeft = limitAmt - spentAmt;
          const fillCls = limitAmt > 0 && spentAmt > limitAmt ? "is-over" : catPct >= 80 && limitAmt > 0 ? "is-warn" : "";
          const rowCls = limitAmt > 0 && spentAmt > limitAmt ? "is-over" : "";
          const statusHtml =
            limitAmt > 0
              ? catLeft < 0
                ? `<span class="cat-status-over">${formatMoney(Math.abs(catLeft), cur)} over</span>`
                : `<span class="cat-status-left">${formatMoney(catLeft, cur)} left</span>`
              : `<span class="meta-text" style="font-size:11px;">No limit set</span>`;

          return `
            <div class="cat-bar-row ${rowCls}">
              <div class="cat-bar-meta">
                <span class="cat-bar-name">${label}</span>
                <div class="cat-bar-figures">
                  <span class="mono">${formatMoney(spentAmt, cur)} / ${formatMoney(limitAmt, cur)}</span>
                  ${statusHtml}
                </div>
              </div>
              <div class="cat-bar-track"><div class="cat-bar-fill ${fillCls}" style="width:${Math.min(100, catPct)}%"></div></div>
            </div>`;
        })
        .join("")}
    </div>

    <form id="quick-spend-form" class="quick-spend-box" novalidate>
      <strong style="font-size:12.5px;">Quick Log — Spent Today</strong>
      <div class="quick-spend-row">
        <input id="quick-spend-amount" type="number" step="0.01" min="0.01" placeholder="Amount (${cur})" aria-label="Amount spent today" required />
        <select id="quick-spend-category" aria-label="Spending category">
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Hotel">Hotel</option>
          <option value="Sightseeing">Activities</option>
          <option value="Shopping">Shopping</option>
          <option value="Other">Other</option>
        </select>
        <input id="quick-spend-note" type="text" placeholder="Note (e.g. Lunch)" aria-label="Spending note" maxlength="60" />
        <button class="btn btn-primary btn-sm" type="submit">Add</button>
      </div>
    </form>

    ${recentEntries.length > 0
      ? `<div class="spend-entries-list">
          ${recentEntries
            .map(
              entry => `
              <div class="spend-entry">
                <div class="spend-entry-left">
                  <div class="spend-entry-title">${escapeHtml(entry.note || entry.category)}</div>
                  <div class="spend-entry-meta">${getShortDate(entry.date)} &bull; ${escapeHtml(entry.category)}</div>
                </div>
                <div class="spend-entry-right">
                  <strong class="mono">${formatMoney(entry.amount, cur)}</strong>
                  <button class="icon-btn" style="width:28px;height:28px;color:var(--danger);" type="button" data-action="delete-spend" data-spend-id="${escapeHtml(entry.id)}" title="Remove entry" aria-label="Remove spending entry">${ICONS.trash}</button>
                </div>
              </div>`
            )
            .join("")}
        </div>`
      : ""}
  `;
}

function renderItineraryPreview() {
  const box = document.getElementById("dashboard-itinerary-preview");
  const cur = state.budget.currency;

  if (state.itineraries.length === 0) {
    box.innerHTML = `
      <div class="card-header">
        <div>
          <h2 class="card-title">Upcoming Itinerary</h2>
          <p class="card-subtitle">Plan places around your city &amp; track completion</p>
        </div>
        <button class="btn btn-ghost btn-sm" type="button" data-nav="itinerary">Open Planner</button>
      </div>
      <div class="state-box compact">
        <div class="state-title">No itinerary stops planned yet</div>
        <div class="state-desc">Add places with start &amp; end time, estimated budget, and mark them completed as you go.</div>
        <div class="view-actions" style="justify-content:center;margin-top:6px;">
          <button class="btn btn-primary btn-sm" type="button" data-action="open-add-activity">+ Add Stop</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="load-sample-itinerary">Load Sample</button>
        </div>
      </div>`;
    return;
  }

  // Sort upcoming (not completed) first, then by date & start time
  const sorted = [...state.itineraries].sort((a, b) => {
    if (Boolean(a.completed) !== Boolean(b.completed)) return a.completed ? 1 : -1;
    return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
  });
  const preview = sorted.slice(0, 5);
  const conflictIds = getAllConflictIds(state.itineraries);

  const completedCount = state.itineraries.filter(i => i.completed).length;
  const totalEst = state.itineraries.reduce((s, i) => s + (Number(i.estimatedCost) || 0), 0);
  const totalSpent = state.itineraries.reduce((s, i) => s + (Number(i.spentCost) || 0), 0);
  const totalLeft = totalEst - totalSpent;

  box.innerHTML = `
    <div class="card-header">
      <div>
        <h2 class="card-title">Upcoming Itinerary</h2>
        <p class="card-subtitle">${completedCount} of ${state.itineraries.length} places completed</p>
      </div>
      <div class="view-actions" style="gap:4px;">
        <button class="btn btn-secondary btn-sm" type="button" data-action="open-add-activity">+ Add</button>
        <button class="btn btn-ghost btn-sm" type="button" data-nav="itinerary">View All</button>
      </div>
    </div>

    <div class="preview-summary-strip">
      <span>Est: <strong class="mono">${formatMoney(totalEst, cur)}</strong></span>
      <span>Spent: <strong class="mono">${formatMoney(totalSpent, cur)}</strong></span>
      <span style="color:${totalLeft < 0 ? "var(--danger)" : "var(--success)"};">${totalLeft < 0 ? "Over" : "Left"}: <strong class="mono">${formatMoney(Math.abs(totalLeft), cur)}</strong></span>
    </div>

    <div class="preview-list">
      ${preview
        .map(act => {
          const left = (Number(act.estimatedCost) || 0) - (Number(act.spentCost) || 0);
          return `
          <div class="preview-item ${act.completed ? "is-completed" : ""}">
            <button
              class="check-btn ${act.completed ? "is-done" : ""}"
              type="button"
              data-action="toggle-complete"
              data-activity-id="${escapeHtml(act.id)}"
              title="${act.completed ? "Mark as pending" : "Mark itinerary completed"}"
              aria-label="${act.completed ? "Mark pending" : "Mark completed"}"
            >${ICONS.check}</button>
            <div class="preview-item-body">
              <div class="preview-item-title">
                ${escapeHtml(act.title)}
                ${act.completed ? `<span class="badge badge-completed">Done</span>` : ""}
                ${conflictIds.has(act.id) && !act.completed ? `<span class="badge badge-conflict">Overlap</span>` : ""}
              </div>
              <div class="preview-item-sub">
                ${act.city ? `${escapeHtml(act.city)} • ` : ""}${getShortDate(act.date)} &bull; ${formatTime12(act.startTime)}–${formatTime12(act.endTime)}
              </div>
              <div class="preview-item-sub mono">
                Est ${formatMoney(act.estimatedCost, act.currency || cur)}${act.completed || act.spentCost > 0 ? ` • Spent ${formatMoney(act.spentCost, act.currency || cur)} • ${left < 0 ? "Over" : "Left"} ${formatMoney(Math.abs(left), act.currency || cur)}` : ""}
              </div>
            </div>
            <div class="preview-item-right">
              <button class="icon-btn" style="width:28px;height:28px;" type="button" data-action="edit-activity" data-activity-id="${escapeHtml(act.id)}" title="Edit stop" aria-label="Edit stop">${ICONS.edit}</button>
            </div>
          </div>`;
        })
        .join("")}
    </div>
  `;
}

/* --- Search Page --- */
function renderSearchPage() {
  const resultsEl = document.getElementById("page-search-results");
  const statusEl = document.getElementById("page-search-status");
  const favEl = document.getElementById("favourites-grid");
  const favCountEl = document.getElementById("fav-count-label");

  if (state.loading.search) {
    statusEl.textContent = "Searching destinations...";
    resultsEl.innerHTML = Array(4)
      .fill(`<div class="result-card"><div class="skeleton skeleton-line med"></div><div class="skeleton skeleton-line short"></div><div class="skeleton skeleton-line"></div></div>`)
      .join("");
  } else if (state.errors.search) {
    statusEl.textContent = "Search failed";
    resultsEl.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box is-error">
          <div class="state-icon">${ICONS.alert}</div>
          <div class="state-title">No response received from destination service</div>
          <div class="state-desc">${escapeHtml(state.errors.search)}</div>
          <button class="btn btn-primary btn-sm" type="button" data-action="retry-search">Retry Search</button>
        </div>
      </div>`;
  } else if (state.searchResults.length > 0) {
    statusEl.textContent = `${state.searchResults.length} location${state.searchResults.length > 1 ? "s" : ""} found for "${state.searchQuery}"`;
    resultsEl.innerHTML = state.searchResults.map((city, idx) => buildDestinationCardHtml(city, idx, "search")).join("");
  } else if (state.searchQuery.length >= 2) {
    statusEl.textContent = "0 results";
    resultsEl.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box">
          <div class="state-title">No destinations found</div>
          <div class="state-desc">Try a different spelling or a nearby major city for "${escapeHtml(state.searchQuery)}".</div>
        </div>
      </div>`;
  } else {
    statusEl.textContent = "Enter at least 2 characters";
    resultsEl.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box">
          <div class="state-icon">${ICONS.compass}</div>
          <div class="state-title">Search for any city worldwide</div>
          <div class="state-desc">Get coordinates, timezone, population, live weather, and currency rates instantly.</div>
        </div>
      </div>`;
  }

  // Favourites section
  favCountEl.textContent = `${state.favourites.length} saved`;
  if (state.favourites.length === 0) {
    favEl.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box compact">
          <div class="state-desc">No favourite destinations yet. Click the star button on any city to save it here.</div>
        </div>
      </div>`;
  } else {
    favEl.innerHTML = state.favourites.map((city, idx) => buildDestinationCardHtml(city, idx, "fav")).join("");
  }
}

function buildDestinationCardHtml(city, idx, source) {
  const fav = isFavourite(city);
  return `
    <article class="result-card" data-lat="${city.latitude}" data-lon="${city.longitude}">
      <div class="result-card-top">
        <div>
          <div class="result-card-city">${escapeHtml(city.name)}</div>
          <div class="result-card-country">${escapeHtml([city.region, city.country].filter(Boolean).join(", "))}</div>
        </div>
        <button class="icon-btn ${fav ? "fav-active" : ""}" type="button" data-action="toggle-dest-fav" data-source="${source}" data-index="${idx}" title="Toggle favourite" aria-label="Toggle favourite for ${escapeHtml(city.name)}">
          ${ICONS.star}
        </button>
      </div>
      <div class="result-card-meta">
        <span class="mono">Coords: ${city.latitude.toFixed(3)}, ${city.longitude.toFixed(3)}</span>
        <span>Timezone: ${escapeHtml(city.timezone)}</span>
        <span>Population: ${formatPopulation(city.population)}</span>
      </div>
      <div class="result-card-actions">
        <button class="btn btn-primary btn-sm" style="flex:1;" type="button" data-action="pick-destination" data-source="${source}" data-index="${idx}">Explore City</button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="send-to-compare" data-source="${source}" data-index="${idx}">Compare</button>
      </div>
    </article>`;
}

/* --- Saved Trips Page --- */
function renderTripsPage() {
  const grid = document.getElementById("trips-grid");
  const { search, sort } = state.tripsFilter;
  const q = search.trim().toLowerCase();

  let list = state.trips.filter(trip => {
    if (!q) return true;
    const destText = (trip.destinations || []).map(d => `${d.name} ${d.country}`).join(" ").toLowerCase();
    return trip.name.toLowerCase().includes(q) || destText.includes(q);
  });

  if (sort === "startAsc") list.sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));
  else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "budgetDesc") list.sort((a, b) => (b.budget || 0) - (a.budget || 0));
  else list.sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""));

  if (state.trips.length === 0) {
    grid.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box">
          <div class="state-icon">${ICONS.compass}</div>
          <div class="state-title">You have not created any trips yet</div>
          <div class="state-desc">Create your first custom trip or load the sample 5-day Paris trip to explore every feature immediately.</div>
          <div class="view-actions" style="justify-content:center;margin-top:6px;">
            <button class="btn btn-primary" type="button" data-action="open-new-trip">+ Create First Trip</button>
            <button class="btn btn-secondary" type="button" data-action="load-sample">Load Sample Paris Trip</button>
          </div>
        </div>
      </div>`;
    return;
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="state-box compact">
          <div class="state-title">No trips match "${escapeHtml(search)}"</div>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = list
    .map(trip => {
      const isActive = trip.id === state.activeTripId;
      const destChips = (trip.destinations || [])
        .map(d => `<span class="chip" style="padding:2px 8px;font-size:11.5px;">${escapeHtml(d.name)}</span>`)
        .join("");

      return `
        <article class="trip-card ${isActive ? "is-active" : ""}" data-trip-id="${escapeHtml(trip.id)}">
          <div class="trip-card-header">
            <div>
              <h3 class="trip-card-title">${escapeHtml(trip.name)}</h3>
              <p class="trip-card-dates">${formatDateReadable(trip.startDate)} → ${formatDateReadable(trip.endDate)}</p>
            </div>
            ${isActive ? `<span class="api-tag">Selected</span>` : ""}
          </div>

          <div class="chip-list">${destChips || `<span class="meta-text">No destinations attached yet</span>`}</div>

          <div class="trip-card-stats">
            <div class="trip-card-stat">
              <strong>${getTripDayCount(trip)}d</strong>
              <span>Duration</span>
            </div>
            <div class="trip-card-stat">
              <strong>${(trip.destinations || []).length}</strong>
              <span>Cities</span>
            </div>
            <div class="trip-card-stat">
              <strong class="mono">${formatMoney(trip.budget, trip.currency)}</strong>
              <span>Planned Budget</span>
            </div>
          </div>

          ${trip.notes ? `<p class="meta-text">${escapeHtml(trip.notes)}</p>` : ""}

          <div class="trip-card-actions">
            <button class="btn btn-primary btn-sm" type="button" data-action="open-trip" data-trip-id="${escapeHtml(trip.id)}">View City</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="edit-trip" data-trip-id="${escapeHtml(trip.id)}" title="Edit trip">${ICONS.edit}<span>Edit</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="duplicate-trip" data-trip-id="${escapeHtml(trip.id)}" title="Duplicate trip">${ICONS.copy}</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="export-trip" data-trip-id="${escapeHtml(trip.id)}" title="Export trip JSON">JSON</button>
            <button class="btn btn-ghost btn-sm" style="color:var(--danger);margin-left:auto;" type="button" data-action="delete-trip" data-trip-id="${escapeHtml(trip.id)}" title="Delete trip">${ICONS.trash}</button>
          </div>
        </article>`;
    })
    .join("");
}

/* --- Compare Destinations Page --- */
function renderComparePage() {
  renderCompareCard("a");
  renderCompareCard("b");
  renderCompareTable();
}

function renderCompareCard(slot) {
  const box = document.getElementById(`compare-card-${slot}`);
  const item = state.compare[slot];

  if (item.loading) {
    box.innerHTML = `
      <div class="stack-gap">
        <div class="skeleton skeleton-line short"></div>
        <div class="skeleton skeleton-block"></div>
        <div class="skeleton skeleton-line med"></div>
      </div>`;
    return;
  }

  if (item.error) {
    box.innerHTML = `
      <div class="state-box compact is-error">
        <div class="state-icon">${ICONS.alert}</div>
        <div class="state-title">Failed to load Destination ${slot.toUpperCase()}</div>
        <div class="state-desc">${escapeHtml(item.error)}</div>
        <button class="btn btn-primary btn-sm" type="button" data-action="retry-compare" data-slot="${slot}">Retry</button>
      </div>`;
    return;
  }

  if (!item.destination || !item.weather) {
    box.innerHTML = `
      <div class="state-box compact">
        <div class="state-title">Select Destination ${slot.toUpperCase()}</div>
        <div class="state-desc">Search above or click "Paris vs London" to compare two cities live.</div>
      </div>`;
    return;
  }

  const d = item.destination;
  const c = item.weather.current;
  const meta = getWeatherMeta(c.code);

  box.innerHTML = `
    <div class="card-header" style="margin-bottom:4px;">
      <div>
        <h3 style="font-size:20px;font-weight:800;">${escapeHtml(d.name)}</h3>
        <p class="card-subtitle">${escapeHtml([d.region, d.country].filter(Boolean).join(", "))}</p>
      </div>
      <span class="api-tag">Slot ${slot.toUpperCase()}</span>
    </div>
    <div style="display:flex;align-items:center;gap:12px;">
      <div class="weather-icon-big" style="width:52px;height:52px;" aria-hidden="true">${ICONS[meta.icon]}</div>
      <div>
        <div class="compare-temp">${formatTemp(c.temp)}</div>
        <div class="meta-text">${escapeHtml(meta.label)}</div>
      </div>
    </div>
    <div class="compare-metrics">
      <div class="metric-box"><div class="metric-label">Rain Chance</div><div class="metric-value">${c.rainProb}%</div></div>
      <div class="metric-box"><div class="metric-label">Humidity</div><div class="metric-value">${c.humidity}%</div></div>
      <div class="metric-box"><div class="metric-label">Wind</div><div class="metric-value">${Math.round(c.windSpeed)} km/h</div></div>
      <div class="metric-box"><div class="metric-label">Local Time</div><div class="metric-value mono" style="font-size:13px;">${escapeHtml(formatLocalTime(d.timezone))}</div></div>
    </div>
  `;
}

function renderCompareTable() {
  const wrap = document.getElementById("compare-table-container");
  const A = state.compare.a;
  const B = state.compare.b;

  if (!A.destination || !A.weather || !B.destination || !B.weather) {
    wrap.classList.add("hidden");
    return;
  }

  wrap.classList.remove("hidden");
  const avgRange = daily => {
    const avgMax = daily.reduce((s, x) => s + x.maxTemp, 0) / daily.length;
    const avgMin = daily.reduce((s, x) => s + x.minTemp, 0) / daily.length;
    return `${formatTemp(avgMax)} / ${formatTemp(avgMin)}`;
  };
  const rateText = item =>
    item.rateToBase
      ? `1 ${item.currencyCode} = ${item.rateToBase.toFixed(2)} ${state.baseCurrency}`
      : item.currencyCode;

  wrap.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Metric</th>
          <th>${escapeHtml(A.destination.name)}</th>
          <th>${escapeHtml(B.destination.name)}</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Current Temperature</td><td><strong>${formatTemp(A.weather.current.temp)}</strong></td><td><strong>${formatTemp(B.weather.current.temp)}</strong></td></tr>
        <tr><td>Weather Condition</td><td>${escapeHtml(getWeatherMeta(A.weather.current.code).label)}</td><td>${escapeHtml(getWeatherMeta(B.weather.current.code).label)}</td></tr>
        <tr><td>Rain Probability</td><td>${A.weather.current.rainProb}%</td><td>${B.weather.current.rainProb}%</td></tr>
        <tr><td>Humidity / Wind</td><td>${A.weather.current.humidity}% / ${Math.round(A.weather.current.windSpeed)} km/h</td><td>${B.weather.current.humidity}% / ${Math.round(B.weather.current.windSpeed)} km/h</td></tr>
        <tr><td>7-Day Avg (High / Low)</td><td>${avgRange(A.weather.daily)}</td><td>${avgRange(B.weather.daily)}</td></tr>
        <tr><td>Timezone</td><td class="mono">${escapeHtml(A.destination.timezone)}</td><td class="mono">${escapeHtml(B.destination.timezone)}</td></tr>
        <tr><td>Coordinates</td><td class="mono">${A.destination.latitude.toFixed(2)}°, ${A.destination.longitude.toFixed(2)}°</td><td class="mono">${B.destination.latitude.toFixed(2)}°, ${B.destination.longitude.toFixed(2)}°</td></tr>
        <tr><td>Population</td><td>${formatPopulation(A.destination.population)}</td><td>${formatPopulation(B.destination.population)}</td></tr>
        <tr><td>Currency (${state.baseCurrency} ref)</td><td>${escapeHtml(rateText(A))}</td><td>${escapeHtml(rateText(B))}</td></tr>
      </tbody>
    </table>
  `;
}

/* --- Standalone Itinerary Planner Page --- */
function renderItineraryPage() {
  const tripBar = document.getElementById("itinerary-trip-bar");
  const conflictBanner = document.getElementById("itinerary-conflict-banner");
  const kpiStrip = document.getElementById("itinerary-summary-strip");
  const dateSelect = document.getElementById("filter-date");
  const groupsEl = document.getElementById("itinerary-groups");

  const itemsAll = state.itineraries;
  const cur = state.budget.currency;
  const completedCount = itemsAll.filter(i => i.completed).length;
  const totalEst = itemsAll.reduce((s, a) => s + (Number(a.estimatedCost) || 0), 0);
  const totalSpent = itemsAll.reduce((s, a) => s + (Number(a.spentCost) || 0), 0);
  const budgetLeft = totalEst - totalSpent;

  // Standalone progress bar (no longer tied to Saved Trips)
  const pctDone = itemsAll.length > 0 ? Math.round((completedCount / itemsAll.length) * 100) : 0;
  tripBar.innerHTML = `
    <div style="flex:1;min-width:220px;">
      <strong style="font-size:15.5px;">Itinerary Progress: ${completedCount} / ${itemsAll.length} completed</strong>
      <p class="meta-text">Saved directly in your Itinerary section &bull; Independent from Saved Trips</p>
      <div class="progress-track" style="margin-top:8px;max-width:340px;">
        <div class="progress-fill" style="width:${pctDone}%"></div>
      </div>
    </div>
    <div class="view-actions no-print">
      <span class="api-tag">${pctDone}% Complete</span>
    </div>`;

  // Populate date filter dropdown while preserving selection
  const uniqueDates = [...new Set(itemsAll.map(a => a.date))].sort();
  if (state.filters.date !== "all" && !uniqueDates.includes(state.filters.date)) {
    state.filters.date = "all";
  }
  dateSelect.innerHTML =
    `<option value="all">All Dates (${uniqueDates.length})</option>` +
    uniqueDates
      .map(d => `<option value="${d}" ${state.filters.date === d ? "selected" : ""}>${formatDateReadable(d)}</option>`)
      .join("");

  // Detect overlapping upcoming activities
  const conflictIds = getAllConflictIds(itemsAll);
  if (conflictIds.size > 0) {
    conflictBanner.classList.remove("hidden");
    conflictBanner.innerHTML = `${ICONS.alert}<span><strong>${conflictIds.size} overlapping activit${conflictIds.size === 1 ? "y" : "ies"} detected.</strong> Highlighted stops share overlapping times on the same date.</span>`;
  } else {
    conflictBanner.classList.add("hidden");
  }

  // KPI strip: Completed, Total Estimated, Budget Spent, Left / Over
  kpiStrip.innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Completed</div><div class="kpi-value">${completedCount} / ${itemsAll.length}</div></div>
    <div class="kpi-card"><div class="kpi-label">Estimated Budget</div><div class="kpi-value">${formatMoney(totalEst, cur)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Budget Spent</div><div class="kpi-value">${formatMoney(totalSpent, cur)}</div></div>
    <div class="kpi-card"><div class="kpi-label">${budgetLeft < 0 ? "Over Budget" : "Budget Left"}</div><div class="kpi-value" style="color:${budgetLeft < 0 ? "var(--danger)" : "var(--success)"};">${formatMoney(Math.abs(budgetLeft), cur)}</div></div>
  `;

  if (itemsAll.length === 0) {
    groupsEl.innerHTML = `
      <div class="card">
        <div class="state-box">
          <div class="state-title">No itinerary stops saved yet</div>
          <div class="state-desc">Add places with start time, end time, estimated budget, and track how much you actually spend as you complete each stop.</div>
          <div class="view-actions" style="justify-content:center;margin-top:6px;">
            <button class="btn btn-primary btn-sm" type="button" data-action="open-add-activity">+ Add Itinerary Stop</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="load-sample-itinerary">Load Sample Itinerary</button>
          </div>
        </div>
      </div>`;
    return;
  }

  // Apply filters
  const q = state.filters.search.trim().toLowerCase();
  const filtered = itemsAll.filter(act => {
    if (state.filters.date !== "all" && act.date !== state.filters.date) return false;
    if (state.filters.status === "completed" && !act.completed) return false;
    if (state.filters.status === "upcoming" && act.completed) return false;
    if (state.filters.category !== "all" && act.category !== state.filters.category) return false;
    if (q) {
      const hay = `${act.title} ${act.city || ""} ${act.location} ${act.notes || ""} ${act.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    groupsEl.innerHTML = `
      <div class="card">
        <div class="state-box compact">
          <div class="state-title">No itinerary stops match your current filters</div>
          <button class="btn btn-secondary btn-sm" type="button" data-action="reset-filters">Reset Filters</button>
        </div>
      </div>`;
    return;
  }

  // Group filtered items by date
  const grouped = new Map();
  filtered.forEach(act => {
    if (!grouped.has(act.date)) grouped.set(act.date, []);
    grouped.get(act.date).push(act);
  });

  const sortedDates = [...grouped.keys()].sort();
  groupsEl.innerHTML = sortedDates
    .map(dateStr => {
      const items = grouped.get(dateStr);
      if (state.filters.sort === "costDesc") items.sort((a, b) => (b.estimatedCost || 0) - (a.estimatedCost || 0));
      else if (state.filters.sort === "costAsc") items.sort((a, b) => (a.estimatedCost || 0) - (b.estimatedCost || 0));
      else items.sort((a, b) => a.startTime.localeCompare(b.startTime));

      const dayEst = items.reduce((s, a) => s + (Number(a.estimatedCost) || 0), 0);
      const daySpent = items.reduce((s, a) => s + (Number(a.spentCost) || 0), 0);
      const dayDone = items.filter(a => a.completed).length;

      return `
        <section class="day-group" data-date="${dateStr}">
          <div class="day-group-header">
            <h3 class="day-group-title">${formatDateReadable(dateStr)}</h3>
            <div class="day-group-meta">
              <span>${dayDone}/${items.length} done</span>
              <span class="mono">Est ${formatMoney(dayEst, cur)}</span>
              <strong class="mono">Spent ${formatMoney(daySpent, cur)}</strong>
              <button class="btn btn-ghost btn-sm no-print" type="button" data-action="add-activity-date" data-date="${dateStr}">+ Add</button>
            </div>
          </div>
          <div class="day-activities">
            ${items
              .map(act => {
                const catClass = `badge-cat-${act.category.toLowerCase()}`;
                const hasConflict = conflictIds.has(act.id);
                const left = (Number(act.estimatedCost) || 0) - (Number(act.spentCost) || 0);
                const itemCur = act.currency || cur;
                return `
                  <article class="activity-card ${hasConflict ? "has-conflict" : ""} ${act.completed ? "is-completed" : ""}" draggable="true" data-activity-id="${escapeHtml(act.id)}" data-date="${dateStr}">
                    <span class="drag-handle" title="Drag to move to another day">${ICONS.grip}</span>
                    <button
                      class="check-btn ${act.completed ? "is-done" : ""}"
                      type="button"
                      data-action="toggle-complete"
                      data-activity-id="${escapeHtml(act.id)}"
                      title="${act.completed ? "Mark as upcoming" : "Mark itinerary completed"}"
                      aria-label="${act.completed ? "Mark upcoming" : "Mark completed"}"
                    >${ICONS.check}</button>
                    <div class="activity-time">
                      ${formatTime12(act.startTime)}
                      <span>to ${formatTime12(act.endTime)}</span>
                    </div>
                    <div class="activity-body">
                      <div class="activity-title-row">
                        <span class="activity-title">${escapeHtml(act.title)}</span>
                        <span class="badge ${catClass}">${escapeHtml(act.category)}</span>
                        ${act.completed ? `<span class="badge badge-completed">Completed</span>` : ""}
                        ${hasConflict ? `<span class="badge badge-conflict">Time Overlap</span>` : ""}
                      </div>
                      <div class="activity-meta">
                        <span>${act.city ? `<strong>${escapeHtml(act.city)}</strong> • ` : ""}${escapeHtml(act.location)}</span>
                      </div>
                      <div class="itin-budget-row">
                        <span class="itin-budget-pill">Est: ${formatMoney(act.estimatedCost, itemCur)}</span>
                        <span class="itin-budget-pill">Spent: ${formatMoney(act.spentCost, itemCur)}</span>
                        <span class="itin-budget-pill ${left < 0 ? "is-over" : "is-left"}">${left < 0 ? "Over" : "Left"}: ${formatMoney(Math.abs(left), itemCur)}</span>
                      </div>
                    </div>
                    <div class="activity-actions no-print">
                      <button class="icon-btn" type="button" data-action="view-activity" data-activity-id="${escapeHtml(act.id)}" title="View details" aria-label="View activity">${ICONS.eye}</button>
                      <button class="icon-btn" type="button" data-action="edit-activity" data-activity-id="${escapeHtml(act.id)}" title="Edit activity" aria-label="Edit activity">${ICONS.edit}</button>
                      <button class="icon-btn" style="color:var(--danger);" type="button" data-action="delete-activity" data-activity-id="${escapeHtml(act.id)}" title="Delete activity" aria-label="Delete activity">${ICONS.trash}</button>
                    </div>
                  </article>`;
              })
              .join("")}
          </div>
        </section>`;
    })
    .join("");
}

/* --- Settings Page --- */
function renderSettingsPage() {
  document.getElementById("unit-c-btn").classList.toggle("active", state.tempUnit === "C");
  document.getElementById("unit-f-btn").classList.toggle("active", state.tempUnit === "F");
  document.getElementById("settings-base-currency").value = state.baseCurrency;

  const rawBytes = (localStorage.getItem(STORAGE_KEY) || "").length;
  document.getElementById("settings-stats").innerHTML = `
    <div class="stat-item"><strong>${state.trips.length}</strong><span>Saved Trips</span></div>
    <div class="stat-item"><strong>${state.itineraries.length}</strong><span>Itinerary Stops</span></div>
    <div class="stat-item"><strong>${state.favourites.length}</strong><span>Favourites</span></div>
    <div class="stat-item"><strong>${(rawBytes / 1024).toFixed(1)} KB</strong><span>Storage Used</span></div>
  `;
}

/* --- Dropdown Search Renderer (Header & Compare) --- */
function renderDropdown(el, items, status, message, slotType) {
  el.classList.remove("hidden");
  if (status === "loading") {
    el.innerHTML = `<div class="dropdown-message">Searching destinations...</div>`;
    return;
  }
  if (status === "error") {
    el.innerHTML = `<div class="dropdown-message" style="color:var(--danger);">${escapeHtml(message)}</div>`;
    return;
  }
  if (!items || items.length === 0) {
    el.innerHTML = `<div class="dropdown-message">${escapeHtml(message || "No destinations found.")}</div>`;
    return;
  }
  el.innerHTML = items
    .map(
      (city, idx) => `
      <button class="dropdown-item" type="button" role="option" data-dropdown-select="${slotType}" data-item-index="${idx}">
        <div class="dropdown-item-main">
          <div class="dropdown-item-title">${escapeHtml(city.name)}</div>
          <div class="dropdown-item-sub">${escapeHtml([city.region, city.country].filter(Boolean).join(", "))} &bull; ${escapeHtml(city.timezone)}</div>
        </div>
        <span class="meta-text mono">${city.latitude.toFixed(1)}°, ${city.longitude.toFixed(1)}°</span>
      </button>`
    )
    .join("");
}

/* ----------------------------------------------------------------------------
   8. CONTROLLERS / BUSINESS LOGIC
   ---------------------------------------------------------------------------- */

function switchView(viewName, options = {}) {
  const valid = ["dashboard", "search", "trips", "compare", "itinerary", "settings"];
  if (!valid.includes(viewName)) return;
  state.currentView = viewName;

  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${viewName}`));
  renderHeaderAndSidebar();
  closeMobileSidebar();

  // Lazy-load comparison preset the first time user opens Compare
  if (
    viewName === "compare" &&
    !options.skipComparePreset &&
    !state.compare.a.destination &&
    !state.compare.b.destination
  ) {
    loadComparePreset();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function selectDestination(dest, switchToDashboard = true) {
  if (!dest) return;
  state.selectedDestination = { ...dest };
  state.mapOpen = false;
  document.getElementById("map-panel").classList.add("hidden");

  // Auto-suggest destination currency based on country code
  const suggested = getCurrencyForCountry(dest.countryCode);
  if (suggested && suggested !== state.baseCurrency) {
    state.currency.from = state.baseCurrency;
    state.currency.to = suggested;
    document.getElementById("conv-from").value = state.currency.from;
    document.getElementById("conv-to").value = state.currency.to;
  }

  saveToStorage();
  if (switchToDashboard) switchView("dashboard");
  renderHeaderAndSidebar();
  renderDashboardHero();

  // Fetch weather and currency concurrently
  await Promise.all([
    loadWeatherForSelected(),
    convertCurrency(false)
  ]);
}

async function loadWeatherForSelected() {
  const d = state.selectedDestination;
  if (!d) return;

  state.loading.weather = true;
  state.errors.weather = null;
  setGlobalBusy(1);
  renderWeatherSection();

  try {
    const data = await fetchWeather(d.latitude, d.longitude);
    state.weather = data;
    state.weatherUpdatedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (err) {
    console.error("Weather fetch error:", err);
    state.errors.weather = err.message || "Could not connect to Open-Meteo Weather API.";
  } finally {
    state.loading.weather = false;
    setGlobalBusy(-1);
    renderWeatherSection();
  }
}

async function convertCurrency(validateUi = true) {
  const amountInput = document.getElementById("conv-amount");
  const fromEl = document.getElementById("conv-from");
  const toEl = document.getElementById("conv-to");
  const amtErr = document.getElementById("conv-amount-error");
  const pairErr = document.getElementById("conv-pair-error");

  amtErr.textContent = "";
  pairErr.textContent = "";

  const { valid, errors, amount } = validateCurrencyForm(amountInput.value, fromEl.value, toEl.value);
  if (!valid) {
    if (validateUi) {
      if (errors.amount) amtErr.textContent = errors.amount;
      if (errors.pair) pairErr.textContent = errors.pair;
    }
    return;
  }

  state.currency.amount = amount;
  state.currency.from = fromEl.value;
  state.currency.to = toEl.value;
  state.loading.currency = true;
  state.errors.currency = null;
  setGlobalBusy(1);
  renderCurrencyResult();

  try {
    const res = await fetchExchangeRate(fromEl.value, toEl.value);
    state.currency.rate = res.rate;
    state.currency.converted = amount * res.rate;
    state.currency.date = res.date;
  } catch (err) {
    console.error("Currency fetch error:", err);
    state.errors.currency = err.message || "Currency conversion failed.";
    state.currency.converted = null;
  } finally {
    state.loading.currency = false;
    setGlobalBusy(-1);
    renderCurrencyResult();
  }
}

// Temporary cache of dropdown items so delegation reads cleanly by index
const dropdownCache = { header: [], compareA: [], compareB: [] };

async function runHeaderSearch(query) {
  const dropdown = document.getElementById("header-search-results");
  if (query.length < 2) {
    dropdown.classList.add("hidden");
    return;
  }
  if (controllers.headerSearch) controllers.headerSearch.abort();
  controllers.headerSearch = new AbortController();

  renderDropdown(dropdown, [], "loading", "", "header");
  try {
    const results = await fetchDestinations(query, controllers.headerSearch.signal);
    dropdownCache.header = results;
    renderDropdown(dropdown, results, "ok", `No destinations found for "${query}".`, "header");
  } catch (err) {
    if (err.name === "AbortError") return; // Ignore cancelled stale request
    renderDropdown(dropdown, [], "error", err.message || "Search failed.", "header");
  }
}

async function runPageSearch(query) {
  const errEl = document.getElementById("page-search-error");
  state.searchQuery = query.trim();

  if (!state.searchQuery) {
    errEl.textContent = "Please enter a city name to search.";
    return;
  }
  if (state.searchQuery.length < 2) {
    errEl.textContent = "Search must contain at least 2 characters.";
    return;
  }
  errEl.textContent = "";

  if (controllers.pageSearch) controllers.pageSearch.abort();
  controllers.pageSearch = new AbortController();

  state.loading.search = true;
  state.errors.search = null;
  setGlobalBusy(1);
  renderSearchPage();

  try {
    const results = await fetchDestinations(state.searchQuery, controllers.pageSearch.signal);
    state.searchResults = results;
  } catch (err) {
    if (err.name === "AbortError") return;
    state.errors.search = err.message || "Destination search failed.";
    state.searchResults = [];
  } finally {
    state.loading.search = false;
    setGlobalBusy(-1);
    renderSearchPage();
  }
}

async function runCompareSearch(slot, query) {
  const key = slot === "a" ? "compareA" : "compareB";
  const dropdown = document.getElementById(`compare-results-${slot}`);
  if (query.length < 2) {
    dropdown.classList.add("hidden");
    return;
  }
  if (controllers[key]) controllers[key].abort();
  controllers[key] = new AbortController();

  renderDropdown(dropdown, [], "loading", "", key);
  try {
    const results = await fetchDestinations(query, controllers[key].signal);
    dropdownCache[key] = results;
    renderDropdown(dropdown, results, "ok", "No matching cities found.", key);
  } catch (err) {
    if (err.name === "AbortError") return;
    renderDropdown(dropdown, [], "error", err.message || "Search failed.", key);
  }
}

async function loadCompareSlot(slot, dest) {
  const item = state.compare[slot];
  item.destination = { ...dest };
  item.loading = true;
  item.error = null;
  item.currencyCode = getCurrencyForCountry(dest.countryCode);
  renderComparePage();

  try {
    const [weatherRes, rateRes] = await Promise.allSettled([
      fetchWeather(dest.latitude, dest.longitude),
      fetchExchangeRate(item.currencyCode, state.baseCurrency)
    ]);

    if (weatherRes.status === "fulfilled") {
      item.weather = weatherRes.value;
    } else {
      throw weatherRes.reason;
    }
    item.rateToBase = rateRes.status === "fulfilled" ? rateRes.value.rate : null;
  } catch (err) {
    item.error = err?.message || "Could not load weather for this destination.";
    item.weather = null;
  } finally {
    item.loading = false;
    renderComparePage();
  }
}

async function loadComparePreset() {
  document.getElementById("compare-input-a").value = COMPARE_PRESET.a.name;
  document.getElementById("compare-input-b").value = COMPARE_PRESET.b.name;
  await Promise.allSettled([
    loadCompareSlot("a", COMPARE_PRESET.a),
    loadCompareSlot("b", COMPARE_PRESET.b)
  ]);
}

function toggleFavourite(dest) {
  if (!dest) return;
  const idx = state.favourites.findIndex(
    f => Math.abs(f.latitude - dest.latitude) < 0.01 && Math.abs(f.longitude - dest.longitude) < 0.01
  );
  if (idx >= 0) {
    state.favourites.splice(idx, 1);
    showToast(`Removed ${dest.name} from favourites.`, "info");
  } else {
    state.favourites.unshift({ ...dest });
    showToast(`Added ${dest.name} to favourites!`, "success");
  }
  saveToStorage();
  renderHeaderAndSidebar();
  renderDashboardHero();
  renderSearchPage();
  renderSettingsPage();
}

function loadSampleItinerary() {
  const cur = state.budget.currency || state.baseCurrency;
  const sampleStops = [
    {
      id: generateId("act"),
      date: getTodayIso(0),
      startTime: "09:30",
      endTime: "12:00",
      title: "Eiffel Tower & Trocadéro",
      city: "Paris",
      location: "Champ de Mars, Paris",
      category: "Sightseeing",
      estimatedCost: 6500,
      spentCost: 6100,
      completed: true,
      currency: cur,
      notes: "Book summit tickets in advance to skip the queue."
    },
    {
      id: generateId("act"),
      date: getTodayIso(0),
      startTime: "13:00",
      endTime: "14:30",
      title: "Lunch at Café de Flore",
      city: "Paris",
      location: "Saint-Germain-des-Prés",
      category: "Food",
      estimatedCost: 4200,
      spentCost: 0,
      completed: false,
      currency: cur,
      notes: "Try French onion soup and croissants."
    },
    {
      id: generateId("act"),
      date: getTodayIso(0),
      startTime: "15:30",
      endTime: "17:00",
      title: "Seine River Cruise",
      city: "Paris",
      location: "Port de la Bourdonnais",
      category: "Adventure",
      estimatedCost: 2800,
      spentCost: 0,
      completed: false,
      currency: cur,
      notes: "Great golden-hour views of Notre-Dame."
    },
    {
      id: generateId("act"),
      date: getTodayIso(1),
      startTime: "10:00",
      endTime: "13:30",
      title: "Louvre Museum",
      city: "Paris",
      location: "Rue de Rivoli, Paris",
      category: "Sightseeing",
      estimatedCost: 4500,
      spentCost: 0,
      completed: false,
      currency: cur,
      notes: "Start with Denon Wing for Mona Lisa."
    },
    {
      id: generateId("act"),
      date: getTodayIso(1),
      startTime: "16:00",
      endTime: "18:00",
      title: "Shopping at Champs-Élysées",
      city: "Paris",
      location: "8th Arrondissement",
      category: "Shopping",
      estimatedCost: 12000,
      spentCost: 0,
      completed: false,
      currency: cur,
      notes: "Souvenirs and local boutiques."
    },
    {
      id: generateId("act"),
      date: getTodayIso(2),
      startTime: "11:00",
      endTime: "13:00",
      title: "Metro Day Pass & Montmartre Walk",
      city: "Paris",
      location: "Sacré-Cœur Basilica",
      category: "Transport",
      estimatedCost: 1800,
      spentCost: 0,
      completed: false,
      currency: cur,
      notes: "Explore artists' square Place du Tertre."
    }
  ];

  state.itineraries = [...sampleStops, ...state.itineraries];
  saveToStorage();
  renderAll();
  showToast("Sample Paris city itinerary added!", "success");
}

function loadSampleParisTrip() {
  const sample = {
    id: generateId("trip"),
    name: "Paris 5-Day Getaway",
    startDate: getTodayIso(1),
    endDate: getTodayIso(5),
    budget: 85000,
    currency: state.baseCurrency,
    notes: "Overview trip saved independently from the daily Itinerary Planner.",
    destinations: [{ ...DEFAULT_CITY }],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  state.trips.unshift(sample);
  state.activeTripId = sample.id;
  saveToStorage();
  renderAll();
  selectDestination(DEFAULT_CITY, false);
  showToast("Sample Paris trip saved!", "success");
}

/* --- Modals --- */
function openModal(modalId) {
  const overlay = document.getElementById("modal-overlay");
  overlay.classList.remove("hidden");
  overlay.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
  const target = document.getElementById(modalId);
  target.classList.remove("hidden");
  state.activeModal = modalId;
  const firstInput = target.querySelector("input:not([type=hidden]), select, textarea, button");
  if (firstInput) setTimeout(() => firstInput.focus(), 40);
}

function closeAllModals() {
  document.getElementById("modal-overlay").classList.add("hidden");
  document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
  state.activeModal = null;
  state.confirmCallback = null;
}

function openConfirm(title, message, okLabel, onConfirm) {
  document.getElementById("confirm-modal-title").textContent = title;
  document.getElementById("confirm-modal-message").textContent = message;
  document.getElementById("confirm-modal-ok").textContent = okLabel || "Confirm";
  state.confirmCallback = onConfirm;
  openModal("confirm-modal");
}

function clearFormErrors(formId) {
  document.querySelectorAll(`#${formId} [data-error-for]`).forEach(el => {
    el.textContent = "";
  });
}

function openTripModal(trip = null) {
  clearFormErrors("trip-form");
  const isEdit = Boolean(trip);
  document.getElementById("trip-modal-title").textContent = isEdit ? "Edit Trip" : "Save New Trip";
  document.getElementById("trip-submit-btn").textContent = isEdit ? "Update Trip" : "Save Trip";
  document.getElementById("trip-id").value = isEdit ? trip.id : "";
  document.getElementById("trip-name").value = isEdit
    ? trip.name
    : state.selectedDestination
      ? `Trip to ${state.selectedDestination.name}`
      : "";
  document.getElementById("trip-start").value = isEdit ? trip.startDate : getTodayIso(1);
  document.getElementById("trip-end").value = isEdit ? trip.endDate : getTodayIso(5);
  document.getElementById("trip-budget").value = isEdit ? trip.budget : 50000;
  document.getElementById("trip-currency").value = isEdit ? trip.currency : state.baseCurrency;
  document.getElementById("trip-notes").value = isEdit ? trip.notes || "" : "";

  state.tripFormDestinations = isEdit
    ? (trip.destinations || []).map(d => ({ ...d }))
    : state.selectedDestination
      ? [{ ...state.selectedDestination }]
      : [];

  renderTripFormDestChips();
  openModal("trip-modal");
}

function renderTripFormDestChips() {
  const wrap = document.getElementById("trip-destinations-chips");
  if (state.tripFormDestinations.length === 0) {
    wrap.innerHTML = `<span class="meta-text">No destinations added yet.</span>`;
    return;
  }
  wrap.innerHTML = state.tripFormDestinations
    .map(
      (d, idx) => `
      <span class="chip">
        ${escapeHtml(d.name)}, ${escapeHtml(d.countryCode || d.country)}
        <button class="chip-remove" type="button" data-action="remove-trip-form-dest" data-index="${idx}" aria-label="Remove ${escapeHtml(d.name)}">&times;</button>
      </span>`
    )
    .join("");
}

function openActivityModal(activity = null, defaultDate = null) {
  clearFormErrors("activity-form");
  document.getElementById("activity-overlap-warning").classList.add("hidden");
  const cur = activity?.currency || state.budget.currency || state.baseCurrency;
  document.getElementById("act-cost-currency").textContent = cur;
  document.getElementById("act-spent-currency").textContent = cur;

  const isEdit = Boolean(activity);
  document.getElementById("activity-modal-title").textContent = isEdit ? "Edit Itinerary Stop" : "Add Itinerary Stop";
  document.getElementById("act-submit-btn").textContent = isEdit ? "Update Stop" : "Save Itinerary";
  document.getElementById("act-id").value = isEdit ? activity.id : "";
  document.getElementById("act-title").value = isEdit ? activity.title : "";
  document.getElementById("act-city").value = isEdit ? activity.city || "" : state.selectedDestination?.name || "";
  document.getElementById("act-date").value = isEdit ? activity.date : defaultDate || getTodayIso(0);
  document.getElementById("act-category").value = isEdit ? activity.category : "Sightseeing";
  document.getElementById("act-start").value = isEdit ? activity.startTime : "10:00";
  document.getElementById("act-end").value = isEdit ? activity.endTime : "12:00";
  document.getElementById("act-location").value = isEdit ? activity.location : "";
  document.getElementById("act-cost").value = isEdit ? activity.estimatedCost : 0;
  document.getElementById("act-spent").value = isEdit ? activity.spentCost : 0;
  document.getElementById("act-completed").checked = isEdit ? Boolean(activity.completed) : false;
  document.getElementById("act-notes").value = isEdit ? activity.notes || "" : "";

  openModal("activity-modal");
  updateLiveOverlapWarning();
  updateActivityBudgetPreview();
}

function updateActivityBudgetPreview() {
  const est = Number(document.getElementById("act-cost").value) || 0;
  const spent = Number(document.getElementById("act-spent").value) || 0;
  const left = est - spent;
  const cur = document.getElementById("act-cost-currency").textContent || state.budget.currency;
  const el = document.getElementById("act-budget-preview");
  if (!el) return;
  el.innerHTML = `
    <span>Estimated: <strong class="mono">${formatMoney(est, cur)}</strong></span>
    <span>Spent: <strong class="mono">${formatMoney(spent, cur)}</strong></span>
    <span style="color:${left < 0 ? "var(--danger)" : "var(--success)"};">${left < 0 ? "Over" : "Left"}: <strong class="mono">${formatMoney(Math.abs(left), cur)}</strong></span>
  `;
}

function updateLiveOverlapWarning() {
  const box = document.getElementById("activity-overlap-warning");
  const candidate = {
    date: document.getElementById("act-date").value,
    startTime: document.getElementById("act-start").value,
    endTime: document.getElementById("act-end").value
  };
  const ignoreId = document.getElementById("act-id").value || null;
  const conflicts = findOverlapsForActivity(state.itineraries, candidate, ignoreId);

  if (conflicts.length > 0) {
    const names = conflicts.map(c => `"${c.title}" (${formatTime12(c.startTime)}–${formatTime12(c.endTime)})`).join(", ");
    box.classList.remove("hidden");
    box.innerHTML = `${ICONS.alert}<span>Time conflict with ${escapeHtml(names)}. You can adjust the time or save anyway to keep a warning badge.</span>`;
  } else {
    box.classList.add("hidden");
  }
}

function openCompleteModal(activityId) {
  const act = state.itineraries.find(a => a.id === activityId);
  if (!act) return;
  const cur = act.currency || state.budget.currency;
  document.getElementById("complete-act-id").value = act.id;
  document.getElementById("complete-currency").textContent = cur;
  document.getElementById("complete-spent-error").textContent = "";
  document.getElementById("complete-act-summary").textContent =
    `${act.title} • ${formatDateReadable(act.date)} (${formatTime12(act.startTime)}–${formatTime12(act.endTime)})`;
  document.getElementById("complete-spent").value = act.spentCost > 0 ? act.spentCost : act.estimatedCost;
  updateCompleteCalcPreview();
  openModal("complete-modal");
}

function updateCompleteCalcPreview() {
  const id = document.getElementById("complete-act-id").value;
  const act = state.itineraries.find(a => a.id === id);
  if (!act) return;
  const cur = act.currency || state.budget.currency;
  const est = Number(act.estimatedCost) || 0;
  const spent = Number(document.getElementById("complete-spent").value) || 0;
  const left = est - spent;
  document.getElementById("complete-calc-preview").innerHTML = `
    <span>Estimated: <strong class="mono">${formatMoney(est, cur)}</strong></span>
    <span>Spent: <strong class="mono">${formatMoney(spent, cur)}</strong></span>
    <span style="color:${left < 0 ? "var(--danger)" : "var(--success)"};">${left < 0 ? "Over" : "Left"}: <strong class="mono">${formatMoney(Math.abs(left), cur)}</strong></span>
  `;
}

function openBudgetModal() {
  document.getElementById("budget-total-input").value = state.budget.total;
  document.getElementById("budget-total-error").textContent = "";
  document.getElementById("budget-cat-error").textContent = "";
  document.getElementById("budget-currency-select").value = state.budget.currency;
  BUDGET_SECTIONS.forEach(sec => {
    const input = document.getElementById(`cat-budget-${sec}`);
    if (input) input.value = Number(state.budget.categories?.[sec]) || 0;
  });
  document.getElementById("spend-date").value = getTodayIso(0);
  document.getElementById("spend-amount").value = "";
  document.getElementById("spend-amount-error").textContent = "";
  document.getElementById("spend-note").value = "";
  updateBudgetAllocationPreview();
  renderBudgetModalEntries();
  openModal("budget-modal");
}

function updateBudgetAllocationPreview() {
  const el = document.getElementById("budget-allocation-preview");
  if (!el) return;
  const cur = document.getElementById("budget-currency-select").value || state.budget.currency;
  const total = Number(document.getElementById("budget-total-input").value) || 0;
  const allocated = BUDGET_SECTIONS.reduce((sum, sec) => {
    return sum + (Number(document.getElementById(`cat-budget-${sec}`)?.value) || 0);
  }, 0);
  const diff = total - allocated;
  el.innerHTML = `
    <span>Allocated: <strong class="mono">${formatMoney(allocated, cur)}</strong></span>
    <span>Total: <strong class="mono">${formatMoney(total, cur)}</strong></span>
    <span style="color:${diff < 0 ? "var(--danger)" : diff === 0 ? "var(--success)" : "var(--text-secondary)"};">
      ${diff < 0 ? `${formatMoney(Math.abs(diff), cur)} over total` : diff === 0 ? "Exact match" : `${formatMoney(diff, cur)} unallocated`}
    </span>
  `;
}

function renderBudgetModalEntries() {
  const wrap = document.getElementById("budget-entries-list");
  if (!wrap) return;
  const cur = state.budget.currency;
  const entries = [...state.budget.dailyLog].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (entries.length === 0) {
    wrap.innerHTML = `<p class="meta-text" style="text-align:center;padding:8px 0;">No daily spending entries logged yet.</p>`;
    return;
  }
  wrap.innerHTML = `
    <h3 class="subform-title" style="margin-top:6px;">Logged Spending Entries (${entries.length})</h3>
    ${entries
      .map(
        entry => `
        <div class="spend-entry">
          <div class="spend-entry-left">
            <div class="spend-entry-title">${escapeHtml(entry.note || entry.category)}</div>
            <div class="spend-entry-meta">${formatDateReadable(entry.date)} &bull; ${escapeHtml(entry.category)}</div>
          </div>
          <div class="spend-entry-right">
            <strong class="mono">${formatMoney(entry.amount, cur)}</strong>
            <button class="icon-btn" style="width:28px;height:28px;color:var(--danger);" type="button" data-action="delete-spend" data-spend-id="${escapeHtml(entry.id)}" title="Delete entry" aria-label="Delete spending entry">${ICONS.trash}</button>
          </div>
        </div>`
      )
      .join("")}
  `;
}

function openActivityDetail(activityId) {
  const act = state.itineraries.find(a => a.id === activityId);
  if (!act) return;

  state.detailActivityId = act.id;
  const cur = act.currency || state.budget.currency;
  const left = (Number(act.estimatedCost) || 0) - (Number(act.spentCost) || 0);
  const conflicts = findOverlapsForActivity(state.itineraries, act, act.id);

  document.getElementById("detail-modal-title").textContent = act.title;
  document.getElementById("activity-detail-body").innerHTML = `
    <div class="chip-list">
      <span class="badge badge-cat-${act.category.toLowerCase()}">${escapeHtml(act.category)}</span>
      ${act.completed ? `<span class="badge badge-completed">Completed</span>` : `<span class="badge badge-cat-other">Upcoming</span>`}
      ${conflicts.length > 0 ? `<span class="badge badge-conflict">Overlaps with ${conflicts.length} stop</span>` : ""}
    </div>
    <div class="detail-grid">
      <div class="detail-item"><span>Date</span><strong>${formatDateReadable(act.date)}</strong></div>
      <div class="detail-item"><span>Tour Time</span><strong>${formatTime12(act.startTime)} – ${formatTime12(act.endTime)}</strong></div>
      <div class="detail-item"><span>City / Location</span><strong>${escapeHtml([act.city, act.location].filter(Boolean).join(" • "))}</strong></div>
      <div class="detail-item"><span>Estimated Budget</span><strong class="mono">${formatMoney(act.estimatedCost, cur)}</strong></div>
      <div class="detail-item"><span>Budget Spent</span><strong class="mono">${formatMoney(act.spentCost, cur)}</strong></div>
      <div class="detail-item"><span>${left < 0 ? "Over Budget" : "Budget Left"}</span><strong class="mono" style="color:${left < 0 ? "var(--danger)" : "var(--success)"};">${formatMoney(Math.abs(left), cur)}</strong></div>
    </div>
    <div>
      <span class="hero-meta-label">Notes</span>
      <p style="margin-top:4px;color:var(--text-secondary);">${act.notes ? escapeHtml(act.notes) : "No additional notes added."}</p>
    </div>
  `;
  openModal("activity-detail-modal");
}

function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-backdrop").classList.add("hidden");
  document.getElementById("mobile-menu-btn").setAttribute("aria-expanded", "false");
}

/* ----------------------------------------------------------------------------
   9. EVENT HANDLING & EVENT DELEGATION
   ---------------------------------------------------------------------------- */

function bindEvents() {
  // Navigation (header brand, shortcuts, sidebar, mobile bottom nav)
  document.addEventListener("click", e => {
    const navBtn = e.target.closest("[data-view], [data-nav]");
    if (navBtn) {
      const targetView = navBtn.dataset.view || navBtn.dataset.nav;
      switchView(targetView);
      return;
    }

    // Quick popular city chips
    const quickChip = e.target.closest("[data-quick-city]");
    if (quickChip) {
      const cityName = quickChip.dataset.quickCity;
      document.getElementById("page-search-input").value = cityName;
      runPageSearch(cityName);
      if (state.currentView !== "search") switchView("search");
      return;
    }

    // Dropdown selection (header & compare)
    const ddItem = e.target.closest("[data-dropdown-select]");
    if (ddItem) {
      const type = ddItem.dataset.dropdownSelect;
      const idx = Number(ddItem.dataset.itemIndex);
      const city = dropdownCache[type]?.[idx];
      if (!city) return;

      if (type === "header") {
        document.getElementById("header-search-results").classList.add("hidden");
        document.getElementById("header-search-input").value = "";
        document.getElementById("header-search-clear").classList.add("hidden");
        selectDestination(city, true);
      } else if (type === "compareA") {
        document.getElementById("compare-results-a").classList.add("hidden");
        document.getElementById("compare-input-a").value = city.name;
        loadCompareSlot("a", city);
      } else if (type === "compareB") {
        document.getElementById("compare-results-b").classList.add("hidden");
        document.getElementById("compare-input-b").value = city.name;
        loadCompareSlot("b", city);
      }
      return;
    }

    // Close modal button
    if (e.target.closest(".modal-close-btn")) {
      closeAllModals();
      return;
    }

    // Delegated data-action handlers across dynamic cards
    const actBtn = e.target.closest("[data-action]");
    if (actBtn) {
      handleDelegatedAction(actBtn);
      return;
    }

    // Hide open search dropdowns when clicking outside
    if (!e.target.closest(".header-search-wrap")) {
      document.getElementById("header-search-results").classList.add("hidden");
    }
    if (!e.target.closest(".compare-input-wrap")) {
      document.getElementById("compare-results-a").classList.add("hidden");
      document.getElementById("compare-results-b").classList.add("hidden");
    }
  });

  // Close modal when clicking overlay backdrop
  document.getElementById("modal-overlay").addEventListener("click", e => {
    if (e.target.id === "modal-overlay") closeAllModals();
  });

  // Keyboard accessibility: Escape closes modals/drawer/dropdowns
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (state.activeModal) closeAllModals();
      closeMobileSidebar();
      document.getElementById("header-search-results").classList.add("hidden");
      document.getElementById("compare-results-a").classList.add("hidden");
      document.getElementById("compare-results-b").classList.add("hidden");
    }
  });

  // Mobile sidebar drawer toggle
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    const isOpen = sb.classList.toggle("open");
    document.getElementById("sidebar-backdrop").classList.toggle("hidden", !isOpen);
    document.getElementById("mobile-menu-btn").setAttribute("aria-expanded", String(isOpen));
  });
  document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileSidebar);

  // Header Theme & Refresh buttons
  document.getElementById("theme-toggle-btn").addEventListener("click", toggleTheme);
  document.getElementById("settings-theme-btn").addEventListener("click", toggleTheme);
  document.getElementById("refresh-data-btn").addEventListener("click", async () => {
    const btn = document.getElementById("refresh-data-btn");
    btn.classList.add("is-spinning");
    await Promise.all([loadWeatherForSelected(), convertCurrency(false)]);
    btn.classList.remove("is-spinning");
    showToast("Remote weather & currency data refreshed.", "success");
  });

  // Header debounced search
  const headerInput = document.getElementById("header-search-input");
  const headerClear = document.getElementById("header-search-clear");
  const debouncedHeaderSearch = debounce(q => runHeaderSearch(q), 380);
  headerInput.addEventListener("input", () => {
    const q = headerInput.value.trim();
    headerClear.classList.toggle("hidden", !q);
    debouncedHeaderSearch(q);
  });
  headerClear.addEventListener("click", () => {
    headerInput.value = "";
    headerClear.classList.add("hidden");
    document.getElementById("header-search-results").classList.add("hidden");
    headerInput.focus();
  });
  document.getElementById("header-search-form").addEventListener("submit", e => {
    e.preventDefault();
    const q = headerInput.value.trim();
    if (q.length >= 2) {
      document.getElementById("page-search-input").value = q;
      document.getElementById("header-search-results").classList.add("hidden");
      switchView("search");
      runPageSearch(q);
    }
  });

  // Dedicated search page (debounced + submit)
  const pageInput = document.getElementById("page-search-input");
  const debouncedPageSearch = debounce(q => {
    if (q.length >= 2) runPageSearch(q);
  }, 420);
  pageInput.addEventListener("input", () => debouncedPageSearch(pageInput.value.trim()));
  document.getElementById("page-search-form").addEventListener("submit", e => {
    e.preventDefault();
    runPageSearch(pageInput.value);
  });

  // Dashboard CTA buttons & map close
  document.getElementById("dash-new-trip-btn").addEventListener("click", () => openTripModal(null));
  document.getElementById("dash-add-activity-btn").addEventListener("click", () => openActivityModal(null));
  document.getElementById("close-map-btn").addEventListener("click", () => {
    state.mapOpen = false;
    document.getElementById("map-panel").classList.add("hidden");
    renderDashboardHero();
  });

  // Currency converter form
  document.getElementById("currency-form").addEventListener("submit", e => {
    e.preventDefault();
    convertCurrency(true);
  });
  document.getElementById("conv-swap-btn").addEventListener("click", () => {
    const fromEl = document.getElementById("conv-from");
    const toEl = document.getElementById("conv-to");
    const temp = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = temp;
    convertCurrency(false);
  });

  // Saved Trips page buttons & filters
  document.getElementById("new-trip-btn").addEventListener("click", () => openTripModal(null));
  document.getElementById("load-sample-btn").addEventListener("click", loadSampleParisTrip);
  document.getElementById("trips-search-input").addEventListener("input", e => {
    state.tripsFilter.search = e.target.value;
    renderTripsPage();
  });
  document.getElementById("trips-sort-select").addEventListener("change", e => {
    state.tripsFilter.sort = e.target.value;
    renderTripsPage();
  });

  // Compare page inputs & controls
  const debouncedCompA = debounce(q => runCompareSearch("a", q), 380);
  const debouncedCompB = debounce(q => runCompareSearch("b", q), 380);
  document.getElementById("compare-input-a").addEventListener("input", e => debouncedCompA(e.target.value.trim()));
  document.getElementById("compare-input-b").addEventListener("input", e => debouncedCompB(e.target.value.trim()));
  document.getElementById("compare-preset-btn").addEventListener("click", loadComparePreset);
  document.getElementById("compare-swap-btn").addEventListener("click", () => {
    const temp = state.compare.a;
    state.compare.a = state.compare.b;
    state.compare.b = temp;
    document.getElementById("compare-input-a").value = state.compare.a.destination?.name || "";
    document.getElementById("compare-input-b").value = state.compare.b.destination?.name || "";
    renderComparePage();
  });

  // Itinerary toolbar & filters (standalone)
  document.getElementById("itin-add-activity-btn").addEventListener("click", () => openActivityModal(null));
  document.getElementById("itin-load-sample-btn").addEventListener("click", loadSampleItinerary);
  document.getElementById("itin-print-btn").addEventListener("click", () => window.print());
  document.getElementById("itin-export-btn").addEventListener("click", () => {
    if (state.itineraries.length === 0) return showToast("No itinerary stops to export.", "warning");
    downloadJsonFile(`tripwise-itinerary-${getTodayIso()}.json`, state.itineraries);
    showToast("Itinerary exported as JSON!", "success");
  });
  document.getElementById("filter-date").addEventListener("change", e => {
    state.filters.date = e.target.value;
    renderItineraryPage();
  });
  document.getElementById("filter-status").addEventListener("change", e => {
    state.filters.status = e.target.value;
    renderItineraryPage();
  });
  document.getElementById("filter-category").addEventListener("change", e => {
    state.filters.category = e.target.value;
    renderItineraryPage();
  });
  document.getElementById("filter-search").addEventListener("input", e => {
    state.filters.search = e.target.value;
    renderItineraryPage();
  });
  document.getElementById("filter-sort").addEventListener("change", e => {
    state.filters.sort = e.target.value;
    renderItineraryPage();
  });
  document.getElementById("filter-clear-btn").addEventListener("click", resetItineraryFilters);

  // Drag-and-drop itinerary moving between date groups
  const groupsEl = document.getElementById("itinerary-groups");
  groupsEl.addEventListener("dragstart", e => {
    const card = e.target.closest(".activity-card");
    if (!card) return;
    draggedActivityId = card.dataset.activityId;
    card.classList.add("is-dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", draggedActivityId);
  });
  groupsEl.addEventListener("dragend", e => {
    const card = e.target.closest(".activity-card");
    if (card) card.classList.remove("is-dragging");
    document.querySelectorAll(".day-group.drag-over").forEach(g => g.classList.remove("drag-over"));
    draggedActivityId = null;
  });
  groupsEl.addEventListener("dragover", e => {
    const group = e.target.closest(".day-group");
    if (!group || !draggedActivityId) return;
    e.preventDefault();
    group.classList.add("drag-over");
  });
  groupsEl.addEventListener("dragleave", e => {
    const group = e.target.closest(".day-group");
    if (group && !group.contains(e.relatedTarget)) group.classList.remove("drag-over");
  });
  groupsEl.addEventListener("drop", e => {
    const group = e.target.closest(".day-group");
    if (!group) return;
    e.preventDefault();
    group.classList.remove("drag-over");
    const actId = e.dataTransfer.getData("text/plain") || draggedActivityId;
    const newDate = group.dataset.date;
    const act = state.itineraries.find(a => a.id === actId);
    if (act && act.date !== newDate) {
      act.date = newDate;
      saveToStorage();
      renderAll();
      showToast(`Moved "${act.title}" to ${formatDateReadable(newDate)}.`, "success");
    }
  });

  // Activity form submit, live overlap detection & live budget left calc
  document.getElementById("activity-form").addEventListener("submit", handleActivityFormSubmit);
  ["act-date", "act-start", "act-end"].forEach(id => {
    document.getElementById(id).addEventListener("change", updateLiveOverlapWarning);
  });
  ["act-cost", "act-spent"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateActivityBudgetPreview);
  });

  // Complete Itinerary Modal
  document.getElementById("complete-spent").addEventListener("input", updateCompleteCalcPreview);
  document.getElementById("complete-form").addEventListener("submit", handleCompleteFormSubmit);

  // Dashboard Budget Modal & inline Quick Spend form
  document.getElementById("budget-limit-form").addEventListener("submit", handleBudgetLimitSubmit);
  document.getElementById("budget-total-input").addEventListener("input", updateBudgetAllocationPreview);
  document.getElementById("budget-currency-select").addEventListener("change", updateBudgetAllocationPreview);
  document.querySelectorAll(".cat-budget-input").forEach(input => {
    input.addEventListener("input", updateBudgetAllocationPreview);
  });
  document.getElementById("budget-auto-total-btn").addEventListener("click", () => {
    const sum = BUDGET_SECTIONS.reduce((s, sec) => {
      return s + (Number(document.getElementById(`cat-budget-${sec}`)?.value) || 0);
    }, 0);
    if (sum > 0) {
      document.getElementById("budget-total-input").value = sum;
      updateBudgetAllocationPreview();
    }
  });
  document.getElementById("daily-spend-form").addEventListener("submit", handleDailySpendSubmit);
  document.getElementById("dashboard-budget-card").addEventListener("submit", e => {
    if (e.target.id === "quick-spend-form") {
      e.preventDefault();
      handleQuickSpendSubmit();
    }
  });

  // Activity details modal actions
  document.getElementById("detail-edit-btn").addEventListener("click", () => {
    const act = state.itineraries.find(a => a.id === state.detailActivityId);
    closeAllModals();
    if (act) openActivityModal(act);
  });
  document.getElementById("detail-delete-btn").addEventListener("click", () => {
    const id = state.detailActivityId;
    closeAllModals();
    if (id) confirmDeleteActivity(id);
  });

  // Trip form submit & add current destination helper
  document.getElementById("trip-form").addEventListener("submit", handleTripFormSubmit);
  document.getElementById("trip-add-current-dest-btn").addEventListener("click", () => {
    const d = state.selectedDestination;
    if (!d) return showToast("Search and select a destination first.", "warning");
    if (state.tripFormDestinations.some(x => x.name === d.name && x.country === d.country)) {
      return showToast(`${d.name} is already in this trip.`, "info");
    }
    state.tripFormDestinations.push({ ...d });
    renderTripFormDestChips();
  });

  // Confirm modal OK button
  document.getElementById("confirm-modal-ok").addEventListener("click", () => {
    const cb = state.confirmCallback;
    closeAllModals();
    if (typeof cb === "function") cb();
  });

  // Settings controls
  document.querySelectorAll("[data-temp-unit]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.tempUnit = btn.dataset.tempUnit;
      saveToStorage();
      renderAll();
      showToast(`Temperature unit changed to °${state.tempUnit}.`, "info");
    });
  });
  document.getElementById("settings-base-currency").addEventListener("change", e => {
    state.baseCurrency = e.target.value;
    state.currency.from = state.baseCurrency;
    document.getElementById("conv-from").value = state.baseCurrency;
    saveToStorage();
    convertCurrency(false);
    renderSettingsPage();
    showToast(`Default base currency set to ${state.baseCurrency}.`, "info");
  });
  document.getElementById("export-all-btn").addEventListener("click", () => {
    downloadJsonFile(`tripwise-backup-${getTodayIso()}.json`, {
      exportedAt: new Date().toISOString(),
      theme: state.theme,
      tempUnit: state.tempUnit,
      baseCurrency: state.baseCurrency,
      itineraries: state.itineraries,
      budget: state.budget,
      trips: state.trips,
      favourites: state.favourites
    });
    showToast("Backup exported successfully!", "success");
  });
  document.getElementById("import-all-input").addEventListener("change", handleImportJson);
  document.getElementById("reset-data-btn").addEventListener("click", () => {
    openConfirm(
      "Clear All Data?",
      "This permanently removes all saved trips, itineraries, daily spending logs, favourites, and preferences from LocalStorage.",
      "Clear Everything",
      () => {
        localStorage.removeItem(STORAGE_KEY);
        state.trips = [];
        state.itineraries = [];
        state.budget = {
          total: 50000,
          currency: "INR",
          categories: createDefaultCategoryBudgets(),
          dailyLog: []
        };
        state.activeTripId = null;
        state.favourites = [];
        state.theme = "light";
        state.tempUnit = "C";
        state.baseCurrency = "INR";
        renderAll();
        showToast("All local data has been cleared.", "info");
      }
    );
  });
}

function handleDelegatedAction(btn) {
  const action = btn.dataset.action;

  switch (action) {
    case "toggle-favourite":
      toggleFavourite(state.selectedDestination);
      break;
    case "select-favourite": {
      const fav = state.favourites[Number(btn.dataset.favIndex)];
      if (fav) selectDestination(fav, true);
      break;
    }
    case "toggle-dest-fav": {
      const src = btn.dataset.source === "fav" ? state.favourites : state.searchResults;
      const city = src[Number(btn.dataset.index)];
      if (city) toggleFavourite(city);
      break;
    }
    case "pick-destination": {
      const src = btn.dataset.source === "fav" ? state.favourites : state.searchResults;
      const city = src[Number(btn.dataset.index)];
      if (city) selectDestination(city, true);
      break;
    }
    case "send-to-compare": {
      const src = btn.dataset.source === "fav" ? state.favourites : state.searchResults;
      const city = src[Number(btn.dataset.index)];
      if (city) {
        switchView("compare", { skipComparePreset: true });
        document.getElementById("compare-input-b").value = city.name;
        loadCompareSlot("b", city);
        if (!state.compare.a.destination) {
          const fallbackA = state.selectedDestination || COMPARE_PRESET.a;
          document.getElementById("compare-input-a").value = fallbackA.name;
          loadCompareSlot("a", fallbackA);
        }
      }
      break;
    }
    case "select-trip-dest": {
      const trip = getActiveTrip();
      const dest = trip?.destinations?.[Number(btn.dataset.destIndex)];
      if (dest) selectDestination(dest, true);
      break;
    }
    case "toggle-map":
      state.mapOpen = !state.mapOpen;
      document.getElementById("map-panel").classList.toggle("hidden", !state.mapOpen);
      if (state.mapOpen) renderMapEmbed();
      renderDashboardHero();
      break;
    case "refresh-weather":
      loadWeatherForSelected();
      break;
    case "retry-currency":
      convertCurrency(false);
      break;
    case "retry-search":
      if (state.searchQuery) runPageSearch(state.searchQuery);
      break;
    case "compare-current":
      if (state.selectedDestination) {
        switchView("compare", { skipComparePreset: true });
        document.getElementById("compare-input-a").value = state.selectedDestination.name;
        loadCompareSlot("a", state.selectedDestination);
        if (!state.compare.b.destination) {
          document.getElementById("compare-input-b").value = COMPARE_PRESET.b.name;
          loadCompareSlot("b", COMPARE_PRESET.b);
        }
      }
      break;
    case "retry-compare": {
      const slot = btn.dataset.slot;
      if (state.compare[slot]?.destination) loadCompareSlot(slot, state.compare[slot].destination);
      break;
    }
    case "add-current-to-trip": {
      const trip = getActiveTrip();
      const d = state.selectedDestination;
      if (!trip) {
        openTripModal(null);
        return;
      }
      if (!trip.destinations) trip.destinations = [];
      if (trip.destinations.some(x => x.name === d.name && x.country === d.country)) {
        showToast(`${d.name} is already saved in "${trip.name}".`, "info");
      } else {
        trip.destinations.push({ ...d });
        trip.updatedAt = new Date().toISOString();
        saveToStorage();
        renderAll();
        showToast(`Added ${d.name} to "${trip.name}".`, "success");
      }
      break;
    }
    case "open-new-trip":
      openTripModal(null);
      break;
    case "open-budget-modal":
      openBudgetModal();
      break;
    case "delete-spend": {
      const spendId = btn.dataset.spendId;
      state.budget.dailyLog = state.budget.dailyLog.filter(e => e.id !== spendId);
      saveToStorage();
      renderAll();
      if (state.activeModal === "budget-modal") renderBudgetModalEntries();
      showToast("Spending entry removed.", "info");
      break;
    }
    case "load-sample":
      loadSampleParisTrip();
      break;
    case "load-sample-itinerary":
      loadSampleItinerary();
      break;
    case "edit-active-trip": {
      const trip = getActiveTrip();
      if (trip) openTripModal(trip);
      break;
    }
    case "open-trip": {
      const trip = state.trips.find(t => t.id === btn.dataset.tripId);
      if (trip) {
        state.activeTripId = trip.id;
        saveToStorage();
        if (trip.destinations?.[0]) selectDestination(trip.destinations[0], true);
        else switchView("dashboard");
        showToast(`Opened "${trip.name}".`, "info");
      }
      break;
    }
    case "edit-trip": {
      const trip = state.trips.find(t => t.id === btn.dataset.tripId);
      if (trip) openTripModal(trip);
      break;
    }
    case "duplicate-trip": {
      const orig = state.trips.find(t => t.id === btn.dataset.tripId);
      if (orig) {
        const clone = JSON.parse(JSON.stringify(orig));
        clone.id = generateId("trip");
        clone.name = `${orig.name} (Copy)`;
        clone.createdAt = new Date().toISOString();
        clone.updatedAt = new Date().toISOString();
        state.trips.unshift(clone);
        saveToStorage();
        renderAll();
        showToast(`Duplicated "${orig.name}".`, "success");
      }
      break;
    }
    case "export-trip": {
      const trip = state.trips.find(t => t.id === btn.dataset.tripId);
      if (trip) {
        downloadJsonFile(`tripwise-${trip.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`, trip);
        showToast("Trip exported as JSON!", "success");
      }
      break;
    }
    case "delete-trip": {
      const trip = state.trips.find(t => t.id === btn.dataset.tripId);
      if (!trip) return;
      openConfirm(
        "Delete Trip?",
        `Permanently delete "${trip.name}" from Saved Trips? Your standalone Itinerary stops will remain safe.`,
        "Delete Trip",
        () => {
          state.trips = state.trips.filter(t => t.id !== trip.id);
          if (state.activeTripId === trip.id) state.activeTripId = state.trips[0]?.id || null;
          saveToStorage();
          renderAll();
          showToast(`Deleted "${trip.name}".`, "info");
        }
      );
      break;
    }
    case "remove-trip-form-dest":
      state.tripFormDestinations.splice(Number(btn.dataset.index), 1);
      renderTripFormDestChips();
      break;
    case "open-add-activity":
      openActivityModal(null);
      break;
    case "add-activity-date":
      openActivityModal(null, btn.dataset.date);
      break;
    case "toggle-complete": {
      const act = state.itineraries.find(a => a.id === btn.dataset.activityId);
      if (!act) return;
      if (act.completed) {
        act.completed = false;
        saveToStorage();
        renderAll();
        showToast(`Marked "${act.title}" back as upcoming.`, "info");
      } else {
        openCompleteModal(act.id);
      }
      break;
    }
    case "view-activity":
      openActivityDetail(btn.dataset.activityId);
      break;
    case "edit-activity": {
      const act = state.itineraries.find(a => a.id === btn.dataset.activityId);
      if (act) openActivityModal(act);
      break;
    }
    case "delete-activity":
      confirmDeleteActivity(btn.dataset.activityId);
      break;
    case "reset-filters":
      resetItineraryFilters();
      break;
  }
}

function handleTripFormSubmit(e) {
  e.preventDefault();
  clearFormErrors("trip-form");

  const id = document.getElementById("trip-id").value;
  const payload = {
    name: document.getElementById("trip-name").value,
    startDate: document.getElementById("trip-start").value,
    endDate: document.getElementById("trip-end").value,
    budgetRaw: document.getElementById("trip-budget").value,
    currency: document.getElementById("trip-currency").value,
    notes: document.getElementById("trip-notes").value.trim()
  };

  const { valid, errors, budget } = validateTripForm(payload);
  if (!valid) {
    if (errors.name) document.querySelector('[data-error-for="trip-name"]').textContent = errors.name;
    if (errors.startDate) document.querySelector('[data-error-for="trip-start"]').textContent = errors.startDate;
    if (errors.endDate) document.querySelector('[data-error-for="trip-end"]').textContent = errors.endDate;
    if (errors.budget) document.querySelector('[data-error-for="trip-budget"]').textContent = errors.budget;
    if (errors.currency) document.querySelector('[data-error-for="trip-currency"]').textContent = errors.currency;
    return;
  }

  if (id) {
    const existing = state.trips.find(t => t.id === id);
    if (existing) {
      existing.name = payload.name.trim();
      existing.startDate = payload.startDate;
      existing.endDate = payload.endDate;
      existing.budget = budget;
      existing.currency = payload.currency;
      existing.notes = payload.notes;
      existing.destinations = [...state.tripFormDestinations];
      existing.updatedAt = new Date().toISOString();
      showToast(`Updated "${existing.name}".`, "success");
    }
  } else {
    const newTrip = {
      id: generateId("trip"),
      name: payload.name.trim(),
      startDate: payload.startDate,
      endDate: payload.endDate,
      budget,
      currency: payload.currency,
      notes: payload.notes,
      destinations: [...state.tripFormDestinations],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    state.trips.unshift(newTrip);
    state.activeTripId = newTrip.id;
    showToast(`Saved "${newTrip.name}"!`, "success");
  }

  saveToStorage();
  closeAllModals();
  renderAll();
}

function handleActivityFormSubmit(e) {
  e.preventDefault();
  clearFormErrors("activity-form");

  const id = document.getElementById("act-id").value;
  const payload = {
    title: document.getElementById("act-title").value,
    city: document.getElementById("act-city").value.trim(),
    date: document.getElementById("act-date").value,
    category: document.getElementById("act-category").value,
    startTime: document.getElementById("act-start").value,
    endTime: document.getElementById("act-end").value,
    location: document.getElementById("act-location").value,
    costRaw: document.getElementById("act-cost").value,
    spentRaw: document.getElementById("act-spent").value,
    completed: document.getElementById("act-completed").checked,
    notes: document.getElementById("act-notes").value.trim()
  };

  const { valid, errors } = validateActivityForm(payload);
  if (!valid) {
    if (errors.title) document.querySelector('[data-error-for="act-title"]').textContent = errors.title;
    if (errors.date) document.querySelector('[data-error-for="act-date"]').textContent = errors.date;
    if (errors.startTime) document.querySelector('[data-error-for="act-start"]').textContent = errors.startTime;
    if (errors.endTime) document.querySelector('[data-error-for="act-end"]').textContent = errors.endTime;
    if (errors.location) document.querySelector('[data-error-for="act-location"]').textContent = errors.location;
    if (errors.cost) document.querySelector('[data-error-for="act-cost"]').textContent = errors.cost;
    if (errors.spent) document.querySelector('[data-error-for="act-spent"]').textContent = errors.spent;
    return;
  }

  const estimatedCost = Number(payload.costRaw) || 0;
  const spentCost = Number(payload.spentRaw) || 0;
  const conflicts = findOverlapsForActivity(state.itineraries, payload, id || null);
  const cur = document.getElementById("act-cost-currency").textContent || state.budget.currency;

  if (id) {
    const existing = state.itineraries.find(a => a.id === id);
    if (existing) {
      Object.assign(existing, {
        title: payload.title.trim(),
        city: payload.city,
        date: payload.date,
        category: payload.category,
        startTime: payload.startTime,
        endTime: payload.endTime,
        location: payload.location.trim(),
        estimatedCost,
        spentCost,
        completed: payload.completed,
        currency: cur,
        notes: payload.notes
      });
      showToast(conflicts.length ? "Stop updated (time overlap warning)." : "Itinerary stop updated!", conflicts.length ? "warning" : "success");
    }
  } else {
    state.itineraries.push({
      id: generateId("act"),
      title: payload.title.trim(),
      city: payload.city,
      date: payload.date,
      category: payload.category,
      startTime: payload.startTime,
      endTime: payload.endTime,
      location: payload.location.trim(),
      estimatedCost,
      spentCost,
      completed: payload.completed,
      currency: cur,
      notes: payload.notes
    });
    showToast(conflicts.length ? "Stop saved with overlap warning." : "Saved to Itinerary!", conflicts.length ? "warning" : "success");
  }

  saveToStorage();
  closeAllModals();
  renderAll();
}

function handleCompleteFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("complete-act-id").value;
  const errEl = document.getElementById("complete-spent-error");
  const raw = document.getElementById("complete-spent").value;
  const spent = Number(raw);
  if (raw === "" || Number.isNaN(spent) || spent < 0) {
    errEl.textContent = "Enter a valid spent amount (0 or higher).";
    return;
  }
  errEl.textContent = "";

  const act = state.itineraries.find(a => a.id === id);
  if (act) {
    act.spentCost = spent;
    act.completed = true;
    saveToStorage();
    closeAllModals();
    renderAll();
    const left = act.estimatedCost - spent;
    showToast(
      left >= 0
        ? `Completed "${act.title}" — ${formatMoney(left, act.currency || state.budget.currency)} left!`
        : `Completed "${act.title}" — ${formatMoney(Math.abs(left), act.currency || state.budget.currency)} over estimate.`,
      left >= 0 ? "success" : "warning"
    );
  }
}

function handleBudgetLimitSubmit(e) {
  e.preventDefault();
  const raw = document.getElementById("budget-total-input").value;
  const total = Number(raw);
  const errEl = document.getElementById("budget-total-error");
  const catErr = document.getElementById("budget-cat-error");
  errEl.textContent = "";
  catErr.textContent = "";

  if (!raw || Number.isNaN(total) || total <= 0) {
    errEl.textContent = "Enter a total budget greater than zero.";
    return;
  }

  const nextCats = {};
  for (const sec of BUDGET_SECTIONS) {
    const inputVal = document.getElementById(`cat-budget-${sec}`).value;
    const num = Number(inputVal === "" ? 0 : inputVal);
    if (Number.isNaN(num) || num < 0) {
      catErr.textContent = `${sec} budget cannot be negative.`;
      return;
    }
    nextCats[sec] = num;
  }

  state.budget.total = total;
  state.budget.currency = document.getElementById("budget-currency-select").value;
  state.budget.categories = nextCats;
  saveToStorage();
  renderAll();
  showToast("Section budgets & total limit saved!", "success");
}

function handleDailySpendSubmit(e) {
  e.preventDefault();
  const raw = document.getElementById("spend-amount").value;
  const amount = Number(raw);
  const errEl = document.getElementById("spend-amount-error");
  if (!raw || Number.isNaN(amount) || amount <= 0) {
    errEl.textContent = "Enter an amount greater than zero.";
    return;
  }
  errEl.textContent = "";
  state.budget.dailyLog.push({
    id: generateId("exp"),
    amount,
    category: document.getElementById("spend-category").value,
    date: document.getElementById("spend-date").value || getTodayIso(0),
    note: document.getElementById("spend-note").value.trim()
  });
  document.getElementById("spend-amount").value = "";
  document.getElementById("spend-note").value = "";
  saveToStorage();
  renderAll();
  renderBudgetModalEntries();
  showToast(`Logged ${formatMoney(amount, state.budget.currency)} spending!`, "success");
}

function handleQuickSpendSubmit() {
  const amtEl = document.getElementById("quick-spend-amount");
  const catEl = document.getElementById("quick-spend-category");
  const noteEl = document.getElementById("quick-spend-note");
  const amount = Number(amtEl.value);
  if (!amtEl.value || Number.isNaN(amount) || amount <= 0) {
    showToast("Enter a valid spending amount greater than zero.", "warning");
    amtEl.focus();
    return;
  }
  state.budget.dailyLog.push({
    id: generateId("exp"),
    amount,
    category: catEl.value,
    date: getTodayIso(0),
    note: noteEl.value.trim()
  });
  saveToStorage();
  renderAll();
  showToast(`Logged ${formatMoney(amount, state.budget.currency)} spent today!`, "success");
}

function confirmDeleteActivity(activityId) {
  const act = state.itineraries.find(a => a.id === activityId);
  if (!act) return;

  openConfirm(
    "Delete Itinerary Stop?",
    `Remove "${act.title}" (${formatDateReadable(act.date)}) from your itinerary?`,
    "Delete",
    () => {
      state.itineraries = state.itineraries.filter(a => a.id !== activityId);
      saveToStorage();
      renderAll();
      showToast(`Deleted "${act.title}".`, "info");
    }
  );
}

function resetItineraryFilters() {
  state.filters = { date: "all", status: "all", category: "all", search: "", sort: "timeAsc" };
  document.getElementById("filter-date").value = "all";
  document.getElementById("filter-status").value = "all";
  document.getElementById("filter-category").value = "all";
  document.getElementById("filter-search").value = "";
  document.getElementById("filter-sort").value = "timeAsc";
  renderItineraryPage();
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  applyTheme();
  saveToStorage();
}

function handleImportJson(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (Array.isArray(parsed.trips) || Array.isArray(parsed.itineraries)) {
        if (Array.isArray(parsed.trips)) {
          state.trips = parsed.trips.filter(isValidTripObject);
          state.activeTripId = state.trips[0]?.id || null;
        }
        if (Array.isArray(parsed.itineraries)) {
          state.itineraries = parsed.itineraries.filter(isValidItineraryItem).map(normalizeItineraryItem);
        }
        if (parsed.budget && typeof parsed.budget === "object") {
          const defaults = createDefaultCategoryBudgets();
          const cats = {};
          BUDGET_SECTIONS.forEach(sec => {
            const v = Number(parsed.budget.categories?.[sec]);
            cats[sec] = !Number.isNaN(v) && v >= 0 ? v : defaults[sec];
          });
          state.budget = {
            total: Number(parsed.budget.total) > 0 ? Number(parsed.budget.total) : 50000,
            currency: parsed.budget.currency || state.baseCurrency,
            categories: cats,
            dailyLog: Array.isArray(parsed.budget.dailyLog) ? parsed.budget.dailyLog : []
          };
        }
        if (Array.isArray(parsed.favourites)) {
          state.favourites = parsed.favourites.filter(isValidDestinationObject);
        }
        saveToStorage();
        renderAll();
        showToast("Backup restored successfully!", "success");
      } else if (Array.isArray(parsed) && parsed.every(isValidItineraryItem)) {
        state.itineraries = parsed.map(normalizeItineraryItem);
        saveToStorage();
        renderAll();
        showToast("Itinerary imported successfully!", "success");
      } else if (isValidTripObject(parsed)) {
        parsed.id = generateId("trip");
        state.trips.unshift(parsed);
        state.activeTripId = parsed.id;
        saveToStorage();
        renderAll();
        showToast(`Imported trip "${parsed.name}"!`, "success");
      } else {
        throw new Error("File format not recognized.");
      }
    } catch (err) {
      showToast(`Import failed: ${err.message}`, "error");
    } finally {
      e.target.value = "";
    }
  };
  reader.readAsText(file);
}

/* ----------------------------------------------------------------------------
   10. APP INITIALIZATION
   ---------------------------------------------------------------------------- */

function startLiveClock() {
  if (localClockInterval) clearInterval(localClockInterval);
  localClockInterval = setInterval(() => {
    const el = document.getElementById("live-local-time");
    if (el && state.selectedDestination) {
      el.textContent = formatLocalTime(state.selectedDestination.timezone);
    }
  }, 1000);
}

function init() {
  loadFromStorage();
  populateCurrencySelects();
  applyTheme();
  bindEvents();
  startLiveClock();

  if (!state.selectedDestination) {
    state.selectedDestination = { ...DEFAULT_CITY };
  }

  renderAll();

  // Initial live API calls for the default or last-visited destination
  selectDestination(state.selectedDestination, false);
}

document.addEventListener("DOMContentLoaded", init);
