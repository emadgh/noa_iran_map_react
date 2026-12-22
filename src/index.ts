// Legacy/full entry: preserves the 1.1 API and city list. For public locators use /map.
export {default as IranMap} from './components/FullIranMap';
export {iranCities,iranProvinceCapitals,findIranCities,getIranCity,resolveCityMarker,citiesForMarkers} from './data';
export {projectIranCoordinates,IRAN_MAP_WIDTH,IRAN_MAP_HEIGHT} from './geography';
export type {IranCity,IranCityMarker,IranMapProps,IranMarkerEffect,IranMarkerShape,IranPulseOptions,IranPointContext,IranPointTriggerContext,IranTooltipMode} from './types';
