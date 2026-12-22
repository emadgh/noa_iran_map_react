// Server Component or getServerSideProps ONLY; no full directory in client props.
import {findIranCities,resolveCityMarker,citiesForMarkers} from 'noa-iran-map-react/data';
import type {IranCityMarker} from 'noa-iran-map-react/map';

// Example public records; replace with the actual DB query for published dealers.
export function exampleMapProps(){
    const cities=[findIranCities('مشهد','IR-30')[0],findIranCities('دزفول','IR-10')[0]];
    const markers=cities.flatMap((city,index)=>{
        if(!city)return [];
        const marker:IranCityMarker={id:'example-'+index,cityId:city.id,label:city.name,
            description:'نمونه آزمایشی',...(index===0?{color:'#b48739',size:7,shape:'star',effect:'beacon'}:{})};
        const resolved=resolveCityMarker(marker);
        return resolved?[resolved]:[];
    });
    return {markers,cities:citiesForMarkers(markers)};
}
