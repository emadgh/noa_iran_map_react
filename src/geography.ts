import type {IranCity, IranCityMarker} from './types';
export const IRAN_MAP_WIDTH = 654.51147;
export const IRAN_MAP_HEIGHT = 593.71021;
const west = 44.032695, east = 63.333337, north = 39.782056, south = 24.809394;
const mercator = (latitude: number) => Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360));
export function projectIranCoordinates(latitude: number, longitude: number) {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < south || latitude > north || longitude < west || longitude > east) return undefined;
    return {
        x: (longitude - west) / (east - west) * IRAN_MAP_WIDTH,
        y: (mercator(north) - mercator(latitude)) / (mercator(north) - mercator(south)) * IRAN_MAP_HEIGHT,
    };
}
export function resolveIranMarker(marker: IranCityMarker, cityById: ReadonlyMap<string,IranCity>) {
    const city = marker.cityId ? cityById.get(marker.cityId) : undefined;
    const hasExact = marker.latitude !== undefined || marker.longitude !== undefined;
    const point = hasExact
        ? projectIranCoordinates(marker.latitude as number, marker.longitude as number)
        : city && projectIranCoordinates(city.latitude, city.longitude);
    return point ? {marker, city, ...point, label: marker.label || city?.name || marker.id} : undefined;
}
