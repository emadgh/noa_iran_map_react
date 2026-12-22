# Noa Iran Map React

<div style="flex: 1">
<img src="./docs/assets/demo_image.png" alt="Iran dealer map with neutral province capitals, pulsing active points and a highlighted headquarters marker" width="100%">
</div>
A highly customizable, interactive map of Iran designed for React and Next.js applications. With support for TypeScript,
you can dynamically highlight provinces based on their codes, values, and colors, making it ideal for data visualization
or interactive dashboards.

## Features

- **Dynamic Province Coloring**: Change the color intensity of provinces using their codes and provided values.
- **TypeScript Support**: Enjoy type safety and seamless integration in TypeScript projects.
- **Next.js Ready**: Fully compatible with React and Next.js environments.
- **Interactive**: Easy-to-use props for dynamic updates and event handling.


## Installation

```bash
   npm install github:emadgh/noa_iran_map_react
```


## Usage (legacy/full entry)

```typescript
"use client"
import React from 'react';
import {IranMap} from 'noa-iran-map-react';
import "noa-iran-map-react/dist/index.css";

export default function Home() {
    const data = {
        "IR-32": 100, // استان البرز
        "IR-15": 200, // استان کرمان
        "IR-04": 250, // استان کرمان
        // سایر استان‌ها...
    };

    return (
        <div style={{height:"200px"}}>
            <IranMap data={data}  />
        </div>
    );
}
```

## Props

| Prop Name         | Type                       | Default     | Description                                                     |
|-------------------|----------------------------|-------------|-----------------------------------------------------------------|
| `color`           | `string`                   | `'#FF5733'` | The fill color for provinces that have data.                    |
| `backgroundColor` | `string`                   | `'#E0E0E0'` | The default color for provinces without specific data.          |
| `tooltipLabel`    | `string` | `undefined` | Text preceding the province value when hovering.   |
| `data`            | `Record<string, number>`   | `{}`        | An object containing province codes as keys and values as data. |



## Province Codes

| Province Name | Code  |
|---------------|-------|
| Alborz        | IR-32 |
| Kerman        | IR-15 |
| Fars          | IR-04 |

All province codes's JSON
file: [Download](https://cyberhuginn.github.io/noa_iran_map_react/assets/iran_provinces.json)


## Authors

- [CyberHuginn](https://github.com/cyberhuginn)
- [YousefZare](https://github.com/YousefZare2000)

## City points and dealer markers (fork 1.2)

The map now renders all 31 provinces and optional city-center points in a common
geographical projection. No county/city boundary layer, remote SVG fetch, map
API, API key or tile server is required. Province codes and previous coloring
props remain supported; for Alborz use existing `IR-32`.

```tsx
"use client";
import { IranMap, findIranCities, type IranCityMarker } from "noa-iran-map-react";
import "noa-iran-map-react/dist/index.css";

const tehran = findIranCities("تهران", "IR-07")[0];
const markers: IranCityMarker[] = [
  { id: "demo-1", cityId: tehran.id, label: "تهران", description: "نقطه نمونه" },
  // Alternatively pass exact, verified branch latitude and longitude.
  { id: "demo-2", latitude: 36.2975, longitude: 59.6059, label: "مشهد" },
];

export default function DealerMap() {
  return <IranMap
    markers={markers}
    showProvinceList={false}
    showCities={false}
    backgroundColor="#e8e8e8"
    provinceStroke="#fff"
    markerColor="#252525"
    onMarkerSelect={(marker, city) => console.log(marker.id, city)}
  />;
}
```

- `iranCities`: 1,118 city centers from 31 provinces. Each row has a stable
  ID, Persian name, legacy province code, latitude and longitude.
- `findIranCities(name, provinceCode?)`: exact normalized Persian name lookup.
  Returns an array deliberately: identical names in different provinces must
  not be resolved by guessing.
- `showCities`: when true, shows all city points and a keyboard-accessible
  city picker. Keep false for a clean dealer locator; only supplied markers
  show. City points remain clickable on a single national map.
- `markers`: supply actual published dealerships from your own database,
  using city IDs or confirmed branch coordinates. No dealership data is
  built into this library. A city center is not a street address.
- `onCitySelect`, `onMarkerSelect`, `onProvinceSelect`: callbacks; marker
  selection works by clicking, tapping, keyboard, and the marker list.
- `selectedMarkerId`: controlled selection; omit to use built-in state.
- `markerColor`, `cityColor`, `provinceStroke`, `showProvinceList`, `locale`
  are optional. The map is responsive and inherits the site's font.
- Styles: import the extracted CSS shown above. For Next.js Pages Router,
  put the global stylesheet import in `pages/_app.tsx`.

### Data and attribution

Province boundaries: [Iran GeoJSON province boundaries](https://github.com/ssepehrnoush/Iran-geojson-map-boundaries)
from OpenStreetMap via Mapzen, © OpenStreetMap contributors, under
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The simplified,
projected boundary data in `src/data/provinces.ts` remains under ODbL 1.0;
it is distributed in source form in this fork. The original SVG remains in
`docs/assets/iran.svg` for compatibility. Provincial names/codes follow the
legacy API, so the Alborz code is normalized to IR-32.

City coordinates: [arnpacc/iran-city-coordinates](https://github.com/arnpacc/iran-city-coordinates)
(MIT; original copyright/license in `licenses/iran-city-coordinates-MIT.txt`).
The upstream dataset contains 1,137 entries; 1,118 are retained after a
geographical province check. This is a plausibility check against the
boundary dataset, not an independent survey or a complete official list.
Markers can override the city center with verified branch coordinates.
The visualization is illustrative and not a legal boundary map.

Run `npm test` to build the library and run the SSR, geometry and data checks.

## Next.js production locator (recommended: lean client entry)

The original root entry remains compatible with 1.1 and intentionally contains
the 1,118-city directory. Use these separate entry points instead:

| Import | Purpose | Runtime content |
|---|---|---|
| `noa-iran-map-react/map` | Client component | 31 province shapes, 31 capital records, controls; **no full city directory** |
| `noa-iran-map-react/data` | Server-only city resolution | 1,118 city records and lookup functions; no React UI |
| `noa-iran-map-react` | Legacy/full entry | Complete interactive city directory |
| `noa-iran-map-react/styles.css` | Shared styles | Scoped map styles and opt-in pulse animation |

The SVG boundary shapes and publicly displayed coordinates necessarily reach
the browser. Keep the complete city directory and private dealer information
on the server; only return the public records and the matching city IDs or
coordinates that should actually be shown. The server helper explicitly keeps
only documented marker fields and omits undefined values. It cannot decide
which label/description is private; supply approved public copy. Do not import `/data` in a client
component. A capital is a city center, not a dealer address.

**App Router:** your Server Component reads the DB, resolves markers and passes
only serializable public props to a client component. In a Pages Router app,
the same lookup belongs in `getServerSideProps`. Import the CSS in the layout or
`pages/_app.tsx`.

```ts
// Server only — example, not real dealer data
import { findIranCities, resolveCityMarker, citiesForMarkers } from "noa-iran-map-react/data";

const city = findIranCities("مشهد", "IR-30")[0];
const marker = city && resolveCityMarker({
  id: "demo-hq", cityId: city.id, label: "مشهد",
  description: "نمونه دفتر مرکزی", color: "#b48739",
  size: 7, shape: "star", effect: "beacon",
  pulse: { durationMs: 3200, scale: 2.5, opacity: 0.35 },
});
const markers = marker ? [marker] : [];
const props = { markers, cities: citiesForMarkers(markers) };
```

```tsx
"use client";
import { IranMap } from "noa-iran-map-react/map";
import type { IranCity, IranCityMarker } from "noa-iran-map-react/map";
import "noa-iran-map-react/styles.css";

export function Locator({ markers, cities }: {
  markers: readonly IranCityMarker[]; cities: readonly IranCity[];
}) {
  return <IranMap markers={markers} cities={cities}
    showProvinceCapitals showCities={false}
    showProvinceList={false} markerEffect="pulse"
    markerColor="#252525" capitalColor="#999999"
    onMarkerSelect={(marker, city) => console.log(marker, city)}
  />;
}
```

Neutral capitals have no animation. `hideCoveredCapitals` (default true) removes
a second capital point if an active marker supplies its `cityId`. The active
point may still use exact branch coordinates; use the correct city ID.
`showCities` draws only the array in `cities` when using the lean entry.

### Point styling, pulse effects and icons

All effects are opt-in; the default `markerEffect` is `"none"` for compatibility.
Global options can be overridden per marker, e.g. headquarters uses a gold star
and two slower rings, ordinary dealers use a single gray ring.

| Map option | Per-marker override | Values |
|---|---|---|
| `markerColor` | `color` | CSS color |
| `markerSize` | `size` | radius in SVG units, 1.5–24 |
| `markerShape` | `shape` | dot, pin, diamond, square, star |
| `markerEffect` | `effect` | none, pulse, beacon (two rings) |
| `pulse` | `pulse` | color, durationMs (1400–12000), scale (1.2–4), opacity (0–0.8), delayMs |

`animateMarkers={false}` stops all effects. They also stop when the map is not
visible or the user prefers reduced motion. Pulses only animate opacity/scale,
not layout or the clickable hit target. Capital points never pulse.

Supply arbitrary SVG icon children using `renderMarkerIcon`. Draw around the
origin (0,0); `undefined` keeps the built-in shape. Use client-side functions,
not server-serialized components.

```tsx
<IranMap markers={markers} renderMarkerIcon={({ marker, size, color }) =>
  marker?.id === "demo-hq"
    ? <path d={`M${-size} 0 0 ${-size} ${size} 0 0 ${size}Z`} fill={color} />
    : undefined
} />
```

### Tooltips: built-in or your UI library

`tooltipMode` is `"builtin"` (anchored to the hovered/focused point), `"native"`
(SVG title), or `"none"`. A marker may supply `tooltip: "custom text"` or
`tooltip: false`. Points also have keyboard interaction; clicking a point is
independent of hovering. Use `renderPointTrigger` to integrate ReUI / Base UI:
the callback supplies a native HTML button trigger anchored inside the SVG and point context.
The built-in point tooltip is suppressed when a wrapper is supplied.

```tsx
// Inside your Client Component, with your installed ReUI tooltip primitives:
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

<TooltipProvider delay={250}>
  <IranMap markers={markers} cities={cities} showProvinceCapitals
    tooltipMode="none"
    renderPointTrigger={({ trigger, label, description }) => (
      <Tooltip>
        <TooltipTrigger render={trigger} />
        <TooltipContent sideOffset={8}>
          <strong>{label}</strong>{description && <div>{description}</div>}
        </TooltipContent>
      </Tooltip>
    )}
  />
</TooltipProvider>
```

Use the Base UI `render={trigger}` slot or Radix `asChild` slot so the
actual HTML button remains the trigger. It is already positioned inside an SVG
foreignObject; do not wrap it in a second button. The tooltip portal can be
outside the SVG. There is no
dependency on ReUI or another tooltip package in this map.

Optional view controls: `showMarkerList`, `showCityPicker`, `showSelection`,
`showProvinceList` and `locale`. Set the lists/selection false for map-only
composition with your own site UI. See [client example](examples/DealerMap.tsx)
and [server example](examples/next-server.ts).

### Offline preview

```sh
npm install
npm run demo:build
```

Open `demo-output/IranMap-v1.2.0-Offline.html` directly in your browser.
The single HTML contains the lean map, React runtime, CSS, neutral capitals and
12 explicitly fictional example markers. You can toggle pulses and capitals,
hover or select points, and inspect color/shape overrides. No CDN or API
request is needed. The README screenshot is captured from this build.
