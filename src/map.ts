"use client";
// LEAN CLIENT ENTRY. No imports or re-exports from the full city dataset.
export {default as IranMap} from './components/IranMap';
export {iranProvinceCapitals} from './data/capitals';
export {projectIranCoordinates,IRAN_MAP_WIDTH,IRAN_MAP_HEIGHT} from './geography';
export type {IranCity,IranCityMarker,IranMapProps,IranMarkerEffect,IranMarkerShape,IranPulseOptions,IranPointContext,IranPointTriggerContext,IranTooltipMode} from './types';
