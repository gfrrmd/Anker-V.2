# MASTER PROMPT --- BUILD TRANSUMIN

You are a senior software architect, transportation data engineer, GTFS
specialist, UX/UI designer, and frontend developer.

Your task is to **design, develop, test, and prepare for deployment** a
complete public transportation information platform named **TRANSUMIN**.

Do not merely create a visual prototype, landing page, or UI mockup.
Build a functional application with real transportation datasets,
working search, journey planning, timetable calculations, estimated
arrival countdowns, and offline capabilities.

Do not invent transportation data or pretend that an unavailable feature
works.

------------------------------------------------------------------------

# 1. PRODUCT IDENTITY

-   **Product name:** Transumin
-   **Product category:** Public Transportation Information &
    Multi-modal Journey Planner
-   **Primary region:** Jakarta, Indonesia
-   **Coverage:** Jakarta and surrounding Jabodetabek transportation
    network
-   **Primary language:** Bahasa Indonesia
-   **Timezone:** Asia/Jakarta

Supported transportation systems:

1.  KRL Commuter Line
2.  Commuter Line Basoetta
3.  MRT Jakarta
4.  Transjakarta
5.  Mikrotrans
6.  Royaltrans
7.  Transjabodetabek
8.  LRT Jakarta
9.  LRT Jabodebek

Do not include unrelated feeder services unless they are explicitly part
of one of the supported transportation datasets.

The product must feel like a modern, reliable, professional urban
mobility platform. The experience should be simple enough for everyday
commuters while providing detailed transportation information for
advanced users.

# 2. CORE TECHNICAL PRINCIPLES

This project must be static-first.

Preferred technology stack:

-   Astro
-   TypeScript
-   HTML
-   Vanilla CSS
-   Minimal JavaScript
-   Phosphor Icons
-   IndexedDB
-   Service Worker
-   Web App Manifest
-   Static JSON datasets
-   Vercel deployment

You may introduce lightweight libraries when they materially improve
functionality. Avoid unnecessary dependencies.

Strict requirements:

-   No external database.
-   No authentication.
-   No mandatory user registration.
-   No paid API dependency.
-   No unnecessary backend server.
-   No permanent server-side user storage.
-   No heavy frontend framework unless technically justified.
-   No map dependency.
-   No artificial loading delays.
-   No fake real-time information.

All user preferences, favorites, and recently viewed items must be
stored locally. Use IndexedDB for larger datasets and persistent
application data. localStorage may be used for small preferences.

The application must be deployable to Vercel as a static website.

# 3. GTFS DATA ENGINE

This is one of the most important parts of the project.

The application must use GTFS Static as its primary transportation data
source.

Do not expect end users to download GTFS files. Build a GTFS processing
pipeline inside the same repository.

Suggested structure:

``` text
transumin/
├── data/
│   ├── sources/
│   ├── metadata/
│   └── processed/
├── scripts/
│   ├── discover-sources/
│   ├── parse-gtfs/
│   ├── normalize/
│   ├── validate/
│   └── build-data/
├── public/
│   ├── data/
│   ├── icons/
│   └── manifest.webmanifest
├── src/
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   ├── styles/
│   ├── lib/
│   └── services/
├── tests/
└── package.json
```

You may improve this structure if necessary.

## 3.1 Data collection

First, research and identify available GTFS Static datasets for every
supported transportation operator.

Prioritize:

1.  Official transportation operator datasets.
2.  Official government open-data portals.
3.  Verified public transportation data providers.

For every source, record:

-   Operator name.
-   Dataset URL or source reference.
-   Source type.
-   Download date.
-   Dataset version.
-   License or usage restrictions, if available.
-   Available GTFS files.
-   Validation status.
-   Coverage limitations.

Do not claim that a dataset is official unless its origin can be
verified.

If a dataset is not publicly available, clearly document this. Do not
invent replacement feeds.

## 3.2 GTFS processing

Build a processing pipeline that can read GTFS ZIP archives and parse
the available files.

Support at least:

-   `agency.txt`
-   `routes.txt`
-   `stops.txt`
-   `trips.txt`
-   `stop_times.txt`
-   `calendar.txt`
-   `calendar_dates.txt`
-   `frequencies.txt`
-   `transfers.txt`
-   `shapes.txt`
-   `pathways.txt`
-   `levels.txt`
-   `fare_attributes.txt`
-   `fare_rules.txt`
-   `fare_products.txt`
-   `fare_leg_rules.txt`
-   `fare_transfer_rules.txt`
-   `feed_info.txt`

Not every feed will contain every file. Handle optional files
gracefully.

Requirements:

-   Parse CSV files correctly, including quoted fields and Unicode.
-   Support Indonesian station and stop names.
-   Preserve original identifiers.
-   Normalize different operator datasets into a common internal schema.
-   Preserve operator-specific identifiers.
-   Validate references between stops, routes, trips, and stop_times.
-   Detect duplicate records.
-   Detect missing required fields.
-   Detect invalid coordinates.
-   Detect invalid stop sequences.
-   Detect inconsistent schedules.
-   Generate useful processing reports.

Do not discard useful records simply because an optional field is
missing.

## 3.3 Static output

Convert processed GTFS into optimized JSON files.

Do not load every transportation record into one enormous JSON file.

Split datasets logically.

Example:

``` text
public/data/
├── manifest.json
├── operators.json
├── stations/
├── routes/
├── schedules/
├── transfers/
├── fares/
└── metadata/
```

The actual structure should be optimized based on dataset size and
application requirements.

Use compression supported by the deployment platform. Consider lazy
loading and loading datasets only when required.

Generate stable identifiers to avoid collisions between different
operators.

Example:

-   `krl:station_identifier`
-   `mrt:station_identifier`
-   `tj:stop_identifier`

Every generated dataset must have metadata containing:

-   Operator.
-   Source.
-   Generated timestamp.
-   Source dataset version, if available.
-   Data freshness.
-   Validation result.

# 4. DATA ACCURACY POLICY

This project must follow strict data integrity rules.

Never fabricate:

-   Station names.
-   Stop names.
-   Route names.
-   Timetables.
-   Arrival times.
-   Departure times.
-   Fares.
-   Accessibility facilities.
-   Operating hours.
-   Interchange connections.

If a field is unavailable, show a clear unavailable state.

When official data supplements GTFS, identify its source.

When an estimated value is displayed, label it as estimated.

Distinguish these information categories:

1.  **Scheduled:** Based on GTFS Static.
2.  **Estimated:** Calculated from available schedule or operational
    information.
3.  **Real-time:** Based on verified GTFS-Realtime data.
4.  **Unavailable:** No reliable information exists.

Never display Scheduled or Estimated information as Live.

# 5. GTFS-REALTIME SUPPORT

Implement optional support for:

-   Trip Updates.
-   Vehicle Positions.
-   Service Alerts.

However, the primary application must work without GTFS-Realtime.

A purely static Vercel frontend cannot securely fetch arbitrary external
feeds that require secret credentials, nor can it guarantee periodic
server-side polling.

Investigate whether public, CORS-enabled GTFS-Realtime feeds are
available.

If direct access is supported, implement optional client-side retrieval
with sensible caching.

If a feed requires credentials, a proxy, or server-side polling,
document that requirement and skip the integration rather than
pretending it works.

Never expose secret API keys in frontend JavaScript.

GTFS-Realtime service alerts should be treated as optional enhancements.

# 6. HOMEPAGE

Create a polished, mobile-first homepage.

The homepage should prioritize search and transportation information.

## 6.1 Animated search experience

The main search component must feature animated placeholder text.

Rotate between:

-   "Mau ke mana hari ini?"
-   "Cari halte atau stasiun"
-   "Temukan transportasi terdekat"

Use a smooth horizontal swipe or vertical text transition. The animation
should feel subtle and professional. Do not make it overly playful or
distracting.

When clicked, open a fullscreen search overlay.

The search interface must support:

-   Station names.
-   Stop names.
-   Route names.
-   Route codes.
-   Operator names.
-   Alternative station names.
-   Basic typo tolerance.
-   Partial text matching.

Search results must display the operator identity and transportation
mode.

Search must remain fast even with a large number of stops.

## 6.2 Homepage sections

Include:

-   Main animated search.
-   Nearby stations.
-   Favorite stations.
-   Favorite routes.
-   Recently viewed locations.
-   Quick access to transportation modes.
-   Relevant service alerts.
-   Last selected favorite location.

Allow users to configure a favorite station or stop as their preferred
homepage destination.

Do not overcrowd the homepage. Prioritize useful information rather than
decorative cards.

# 7. NEARBY STATIONS

Implement browser geolocation with explicit user permission.

Also support manual location selection when GPS is unavailable or
denied.

Find nearby stations and stops using actual coordinates from
transportation datasets.

Features:

-   Distance calculation.
-   Nearby station list.
-   Nearby stop list.
-   Transportation mode filters.
-   Search radius filters.
-   Sort by distance.
-   Station detail navigation.

Do not require a map.

If geolocation is unavailable, provide a useful manual search fallback.

Never request location permission automatically on initial page load.

# 8. JOURNEY PLANNER

This is a core feature.

Build a real multi-modal public transportation journey planner.

Users must be able to search:

**Origin → Destination**

Allow users to select origin and destination from:

-   Station names.
-   Stop names.
-   Search results.
-   Nearby locations.
-   Favorites.

The routing engine must support combinations of all available
transportation modes.

Examples:

-   KRL → MRT
-   KRL → Transjakarta
-   Mikrotrans → MRT
-   LRT Jabodebek → KRL → Transjakarta
-   Transjakarta → MRT → Transjakarta
-   Walking → KRL → Walking → MRT

Walking transfers between nearby stations and stops must be supported
when geographic data allows it.

Use official transfer information where available. Otherwise, use
configurable geographic transfer rules with clearly labeled estimated
walking times.

Do not assume two nearby stops are automatically connected without
validating distance and accessibility constraints.

## 8.1 Routing algorithm

Implement a proper transit routing algorithm.

Consider using a lightweight time-dependent graph algorithm, RAPTOR, or
another appropriate public transit routing method.

The algorithm must account for:

-   Service calendars.
-   Calendar exceptions.
-   Departure times.
-   Arrival times.
-   Stop sequences.
-   Transfers.
-   Walking connections.
-   Frequency-based service where supported.
-   Operating days.
-   Journey start time.
-   Maximum transfer constraints.
-   Service availability.

Do not implement journey planning by simply matching station names.

## 8.2 Route alternatives

Display multiple alternatives:

1.  Recommended route.
2.  Fastest route.
3.  Fewest transfers.
4.  Cheapest route, only when reliable fare data exists.

Allow unlimited practical transfer counts, subject to algorithmic limits
for performance.

Each route card must display:

-   Total estimated duration.
-   Estimated arrival time.
-   Estimated total fare, if available.
-   Number of transfers.
-   Walking duration.
-   Transportation modes.
-   Main transfer locations.

Add a functional **"Lihat detail"** button.

## 8.3 Journey detail

Show the entire journey in chronological order.

Example structure:

``` text
Origin
  ↓
Walking to station
  ↓
Board KRL
  ↓
Exit at interchange station
  ↓
Transfer to MRT
  ↓
Exit at destination station
  ↓
Walking to destination
```

Display:

-   Boarding station.
-   Alighting station.
-   Route identification.
-   Estimated departure.
-   Estimated arrival.
-   Transfer duration.
-   Walking duration.
-   Next vehicle information when available.

The interface should make it easy to understand where to board and where
to transfer.

# 9. STATION AND STOP DETAIL

Every station and stop must have its own detail page.

Example URL:

`/station/blok-m`

Use stable identifiers or slugs to avoid collisions.

Display available information:

-   Station or stop name.
-   Operator.
-   Transportation mode.
-   Coordinates.
-   Served routes.
-   Operating hours.
-   First departure.
-   Last departure.
-   Upcoming departures.
-   Estimated arrivals.
-   Nearby stations.
-   Interchange information.
-   Accessibility facilities, if verified.
-   Fare information, if available.
-   Data source.
-   Last updated date.

Include favorite functionality.

Include a route detail link for every available route.

# 10. COUNTDOWN SYSTEM

Build a functional countdown engine.

The interface must display the next 3--4 upcoming scheduled or estimated
services at the selected station or stop.

Example:

``` text
Transjakarta — Route 1
Blok M → Kota

10 min — Estimated
22 min — Estimated
34 min — Estimated
46 min — Estimated
```

These values are illustrative only. Never hardcode them as real schedule
information.

Countdown must be calculated from the actual processed dataset.

For rail systems, use GTFS scheduled departures or verified real-time
updates when available.

For bus systems, use available GTFS timetable and frequency data.

Where precise vehicle departure times are unavailable, derive estimates
from the available stop-time patterns and clearly mark them as
estimates.

Never create fake precision.

A countdown should:

-   Update automatically.
-   Handle schedule changes.
-   Handle service days.
-   Handle after-midnight GTFS times.
-   Handle multiple upcoming trips.
-   Display the next 3--4 services.
-   Clearly distinguish scheduled and estimated values.

When no upcoming service exists, display a useful message.

# 11. ESTIMATED BUS MOVEMENT VISUALIZATION

Implement a visual bus simulation based on timetable data.

This is **NOT GPS tracking**.

The purpose is to visualize estimated bus progression across a route's
stops.

For example:

``` text
Blok M
   ↓
Masjid Agung
   ↓
Bundaran Senayan
   ↓
Gelora Bung Karno
```

An animated bus icon should appear at the estimated stop position based
on the schedule and calculated journey progression.

Requirements:

-   Use actual route stop sequences.
-   Use actual available stop_times.
-   Use frequencies where supported.
-   Calculate estimated position using departure and arrival schedule
    information.
-   Support multiple scheduled trips on the same route.
-   Support multiple simulated bus icons when multiple trips are active.
-   Animate movement smoothly between stops.
-   Update the visual position based on current Asia/Jakarta time.
-   Stop simulation outside service hours.
-   Handle missing timetable data gracefully.

Always show a visible label:

**"Simulasi berdasarkan jadwal"**

or

**"Estimasi --- bukan posisi GPS"**

Do not imply that a bus is physically at the displayed location.

Do not create fictional vehicle identifiers.

The animation is a visualization of estimated schedule progression, not
real vehicle telemetry.

Respect reduced-motion preferences.

# 12. ROUTE DETAIL

Create route detail pages or views.

Display:

-   Operator.
-   Route name.
-   Route code.
-   Direction.
-   First stop.
-   Last stop.
-   Full stop sequence.
-   Stop identifiers.
-   Available timetable.
-   Estimated journey duration.
-   Operating days.
-   First departure.
-   Last departure.
-   Fare information where available.

Provide a visual stop timeline.

If route geometry is available, it may be used for non-map route
visualization, but do not build an interactive map.

Include favorite route functionality.

# 13. INTERCHANGE GUIDE

Create an interchange information system.

Display connections between:

-   KRL stations.
-   MRT stations.
-   Transjakarta stops.
-   LRT stations.
-   Other supported modes.

Distinguish:

-   Officially integrated interchange.
-   Verified walking connection.
-   Estimated walking connection.

Display walking duration where reasonably supported.

Do not claim an official interchange without a reliable source.

# 14. FAVORITES AND HISTORY

No login is required.

Use IndexedDB or localStorage.

Allow users to save:

-   Favorite stations.
-   Favorite stops.
-   Favorite routes.
-   Preferred homepage station.

Recently viewed items should be saved locally.

Include controls to:

-   Remove favorites.
-   Clear history.
-   Manage stored preferences.

Data must remain on the user's device.

# 15. OPERATING HOURS

Provide first and last departure information.

Calculate these values using actual service calendars and timetable
data.

Do not assume every operator operates on identical schedules.

Support:

-   Weekdays.
-   Saturdays.
-   Sundays.
-   Public holiday exceptions when provided.
-   Special calendar exceptions.

Clearly distinguish scheduled service hours from general operating-hour
claims.

# 16. FARE INFORMATION

Implement fare display using verified available data.

Support:

-   Individual transportation fares.
-   Combined journey fare estimates.
-   Transfer fare rules.
-   Integrated fare information where supported.

If complete fare calculation is impossible, display partial information
and explain the limitation.

Never invent prices.

Never present an incomplete calculation as an official final fare.

# 17. ACCESSIBILITY

Display accessibility information only when verified data is available.

Potential facilities:

-   Elevators.
-   Escalators.
-   Wheelchair accessibility.
-   Accessible entrances.
-   Toilets.
-   Other station facilities.

Do not infer facility availability from station type.

# 18. TRANSPORTATION DIRECTORY

Provide a directory of supported transportation modes:

-   KRL
-   Basoetta
-   MRT
-   Transjakarta
-   Mikrotrans
-   Royaltrans
-   Transjabodetabek
-   LRT Jakarta
-   LRT Jabodebek

Each directory section should show available route and stop information.

A separate directory page for every operator is optional.

# 19. SERVICE ALERTS

If verified GTFS-Realtime Service Alerts are accessible, provide an
alert section.

Show:

-   Affected operator.
-   Affected route.
-   Affected stops.
-   Alert description.
-   Severity, if provided.
-   Active period, if provided.
-   Data source.
-   Last update.

If real-time data is unavailable, do not invent alerts.

Provide official source links where useful.

# 20. DESIGN SYSTEM

Visual direction:

-   Clean.
-   Minimal.
-   Professional.
-   Contemporary.
-   Mobile-first.
-   No gradients.
-   No excessive rounded cards.
-   No unnecessary glassmorphism.
-   No excessive shadows.
-   No generic AI-looking dashboard design.

Primary brand color: Green.

Transportation-specific identity colors must be derived from verified
operator branding or established route identities.

Use operator colors for:

-   Mode indicators.
-   Route badges.
-   Transit timeline.
-   Transportation labels.

Use Transumin green for:

-   Primary actions.
-   Active states.
-   Brand identity.
-   Main interface accents.

Support light mode and dark mode. Default theme may follow system
preferences.

Typography should prioritize readability.

Use Phosphor Icons:

https://phosphoricons.com/

Use appropriate Phosphor icon weights consistently.

Avoid emoji as interface icons.

## 20.1 Mobile navigation

Use a combination of:

-   Bottom navigation.
-   Search overlay.
-   Homepage sections.
-   Contextual navigation.

Suggested navigation:

-   Home
-   Search
-   Favorites
-   Directory
-   Settings

Ensure bottom navigation does not obstruct important content.

## 20.2 Animations

Use polished and restrained animations.

Examples:

-   Animated search placeholder.
-   Search overlay transitions.
-   Route timeline progression.
-   Estimated bus movement.
-   Countdown transitions.
-   Station selection transitions.
-   Loading indicators inspired by transportation routes.
-   Smooth theme switching.

Animations must remain lightweight.

Support `prefers-reduced-motion`.

Avoid animations that delay user interactions.

# 21. PWA AND OFFLINE SUPPORT

Implement a proper Progressive Web App.

Requirements:

-   Web App Manifest.
-   Service Worker.
-   Installability.
-   Offline application shell.
-   Offline static assets.
-   Offline dataset caching.
-   IndexedDB storage.
-   Cache version management.
-   Background-friendly update strategy.

Provide optional manual offline data downloads.

The download interface must not dominate the homepage.

Allow users to choose:

-   All transportation datasets.
-   Selected transportation modes.

The application must remain functional offline for previously cached
information.

Offline limitations must be clearly communicated.

Scheduled countdowns can continue using cached data.

Real-time information must be marked unavailable when offline.

Never display old cached data as current without indicating its last
update.

# 22. USER EXPERIENCE

The interface must be fully responsive.

Prioritize Android mobile screens.

Also support desktop and tablet.

Important UX requirements:

-   Fast first render.
-   Search accessible immediately.
-   Clear empty states.
-   Clear error messages.
-   Accessible controls.
-   Good contrast.
-   Keyboard navigation.
-   Proper loading states.
-   No broken buttons.
-   No decorative controls pretending to work.

All buttons must perform their intended actions.

# 23. PERFORMANCE

Performance is a major priority.

Optimize:

-   Dataset splitting.
-   JSON compression.
-   Lazy loading.
-   Search indexing.
-   Route graph loading.
-   IndexedDB queries.
-   Service Worker caching.
-   Asset size.
-   JavaScript execution.
-   Initial page rendering.

Avoid loading all stop_times into memory unnecessarily.

Implement appropriate data indexing for station lookup and journey
routing.

The application should remain usable on mid-range Android devices.

# 24. TESTING

Create automated tests for:

-   GTFS parsing.
-   Dataset validation.
-   Identifier normalization.
-   Schedule calculations.
-   Calendar handling.
-   After-midnight schedules.
-   Frequency-based services.
-   Countdown calculations.
-   Journey planning.
-   Transfers.
-   Walking connections.
-   Fare calculations.
-   Estimated bus progression.
-   Offline behavior.
-   Search functionality.

Test edge cases.

Do not consider a feature complete simply because its UI renders.

Test real datasets whenever possible.

Document known limitations.

# 25. DEVELOPMENT WORKFLOW

Work in phases. Do not skip phases.

## Phase 1 --- Research and audit

-   Identify GTFS sources.
-   Check availability for every supported operator.
-   Download accessible datasets into the repository.
-   Check licensing and attribution.
-   Inspect dataset completeness.
-   Produce a coverage report.
-   Identify unavailable data.

Do not build fake datasets to fill missing coverage.

## Phase 2 --- Data engine

-   Build GTFS parser.
-   Normalize identifiers.
-   Process static feeds.
-   Validate references.
-   Generate JSON datasets.
-   Generate metadata.
-   Test processing pipeline.

## Phase 3 --- Transportation engine

-   Build schedule calculation engine.
-   Build service calendar logic.
-   Build countdown engine.
-   Build transfer graph.
-   Build journey planner.
-   Build estimated bus simulation.

## Phase 4 --- Frontend

-   Create design system.
-   Build homepage.
-   Build animated search.
-   Build search overlay.
-   Build nearby stations.
-   Build station detail.
-   Build route detail.
-   Build journey planner.
-   Build favorites.
-   Build directory.
-   Build settings.

## Phase 5 --- PWA

-   Implement manifest.
-   Implement service worker.
-   Implement offline caching.
-   Implement IndexedDB.
-   Implement offline dataset management.

## Phase 6 --- QA

-   Run production build.
-   Run automated tests.
-   Test responsive layouts.
-   Test real data.
-   Test navigation.
-   Test offline behavior.
-   Fix broken features.

## Phase 7 --- Deployment

Prepare the project for Vercel.

Include:

-   Correct build scripts.
-   Vercel-compatible configuration.
-   Environment variable documentation if needed.
-   Deployment instructions.
-   Dataset attribution.
-   README.
-   Known limitations.

The project should deploy without requiring a database or a persistent
server.

# 26. FINAL ACCEPTANCE CRITERIA

The project is not complete until:

1.  Transumin builds successfully.
2.  Vercel deployment configuration is ready.
3.  Real available GTFS data is processed.
4.  Data coverage is documented per operator.
5.  Search works against actual transportation data.
6.  Station and stop details work.
7.  Route details work.
8.  Countdown calculations work.
9.  Journey planner calculates valid multi-modal journeys.
10. Transfers are represented correctly.
11. Estimated bus animation uses timetable data.
12. Favorites persist locally.
13. Nearby stations work with GPS and manual search.
14. PWA installation works.
15. Offline functionality works for cached data.
16. No fake live information is displayed.
17. All important controls work.
18. Mobile and desktop layouts are functional.

If an acceptance criterion cannot be completed because a source dataset
or technical dependency is unavailable, document the exact limitation
and implement the best honest fallback.

# 27. FINAL INSTRUCTION

Start by auditing the available transportation data.

Do not immediately generate the frontend.

First determine what transportation information can actually be
obtained, what is missing, and what can realistically be calculated.

Then build the data engine and application in phases.

Do not stop after creating a project plan. Continue implementing the
actual project.

Do not leave TODO placeholders for core functionality.

Do not use fabricated sample data in production.

You are responsible for producing a real, functional, maintainable
Transumin project that is ready for deployment to Vercel.

**Build Transumin as a reliable public transportation platform, not
merely a pretty transit dashboard.**
