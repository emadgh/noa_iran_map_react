// SERVER ENTRY: do not import this file from a client boundary in Next.js.
import {iranCities} from './data/cities';
import type {IranCity,IranCityMarker} from './types';
import {resolveIranMarker} from './geography';
export {iranCities};
export {iranProvinceCapitals} from './data/capitals';
export type {IranCity,IranCityMarker} from './types';
function normalize(value:string) {
    return value.normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c\u200f\u200e\u064b-\u065f]/g,'').toLowerCase();
}
const cityById = new Map(iranCities.map(city=>[city.id,city]));
export const getIranCity=(id:string)=>cityById.get(id);
export function findIranCities(name:string,provinceCode?:string):readonly IranCity[] {
    const query=normalize(name);
    return query ? iranCities.filter(city=>(!provinceCode||city.provinceCode===provinceCode)&&normalize(city.name)===query) : [];
}
function defined<T extends object>(value:T):T {
    return Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined)) as T;
}
/** Resolve a public marker's coordinates on the server, leaving only its serializable fields. */
export function resolveCityMarker(marker:IranCityMarker):IranCityMarker|undefined {
    const point=resolveIranMarker(marker,cityById);
    if(!point)return undefined;
    const {city}=point;
    // Explicit projection: accidental extra DB columns are not serialized to the client.
    const pulse=marker.pulse && defined({color:marker.pulse.color,durationMs:marker.pulse.durationMs,
        scale:marker.pulse.scale,opacity:marker.pulse.opacity,delayMs:marker.pulse.delayMs});
    return defined({id:marker.id,cityId:marker.cityId,label:point.label,
        latitude:marker.latitude??city?.latitude,longitude:marker.longitude??city?.longitude,
        description:marker.description,color:marker.color,size:marker.size,shape:marker.shape,
        effect:marker.effect,pulse,tooltip:marker.tooltip});
}
/** Only send city records required for captions and click callbacks. */
export function citiesForMarkers(markers:readonly IranCityMarker[]):readonly IranCity[] {
    const ids=new Set(markers.flatMap(marker=>marker.cityId?[marker.cityId]:[]));
    return [...ids].flatMap(id=>{const city=cityById.get(id);return city?[city]:[]});
}
