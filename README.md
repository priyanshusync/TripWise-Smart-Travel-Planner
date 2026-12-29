# TripWise — Smart Travel Planner

TripWise is a single-page travel planning web application built strictly with **three separate vanilla frontend files**: `index.html`, `style.css`, and `script.js`. It integrates live weather, geocoding, and currency APIs with user-created trips, day-wise itineraries, budget analytics, and LocalStorage persistence.

---

## Problem Statement

Planning a trip usually requires jumping between separate weather sites, currency converters, maps, and notes apps. TripWise combines live remote destination data with local, editable itineraries and budgets in one responsive dashboard without requiring page refreshes or API keys.

---

## Core Features

- **Destination Search (Open-Meteo Geocoding API):** Search cities worldwide with city, region, country, coordinates, timezone, and population.
- **Debounced Search + Request Cancellation:** Uses `debounce()` and `AbortController` so stale API responses never overwrite newer queries.
- **Live Weather Dashboard (Open-Meteo Weather API):** Current temperature, feels like, condition labels, wind speed, humidity, rain probability, sunrise/sunset, weather-based travel suggestions, and a 7-day forecast strip.
- **Live Local Time:** Real-time clock formatted with `Intl.DateTimeFormat` for the selected destination's IANA timezone.
- **Currency Converter (Frankfurter API):** Live exchange rate conversion with swap button, full form validation, loading state, and error/retry support.
- **Day-Wise Itinerary Builder (Full CRUD):** Add, edit, view, delete, filter (by date, category, search), and sort activities.
- **Overlapping Activity Detection:** Automatically warns inside the modal and highlights conflicting activities on the same date.
- **Budget Management & Analytics:** Tracks total budget, spent amount, remaining amount, daily average, budget progress bar, and category breakdown automatically.
- **Destination Comparison:** Compares two destinations side by side using `Promise.allSettled` with independent loading and error/retry states.
- **Saved Trips & LocalStorage Persistence:** Save, open, edit, duplicate, export (JSON), and delete trips. Handles corrupted LocalStorage data safely.
- **Loading, Error, Empty & Retry States:** Visible skeleton loaders, helpful empty states, toast notifications, and retry buttons across API sections.

## Features Included

1. Destination comparison (`Promise.allSettled`)
2. Debounced search with `AbortController` cancellation
3. Overlapping activity detection
4. Multiple destinations inside a single trip
5. Dark / Light mode toggle (persisted)
6. Budget analytics with category bars
7. Weather-based smart suggestions
8. Drag-and-drop itinerary moving between dates
9. OpenStreetMap embedded map preview
10. Favourite destinations
11. Duplicate trip functionality
12. Export / Import JSON backup & Print itinerary (`@media print`)
