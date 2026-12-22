# Noa Iran Map React

<div style="flex: 1">
<img src="https://cyberhuginn.github.io/noa_iran_map_react/assets/demo_image.png" alt="Kara Persian Datepicker Screenshot" width="auto" height="400">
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


## Usage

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

## City points and dealer markers (fork 1.1)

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
