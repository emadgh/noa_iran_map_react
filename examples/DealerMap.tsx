"use client";
import React,{useState} from 'react';
import {IranMap} from 'noa-iran-map-react/map';
import type {IranCity,IranCityMarker} from 'noa-iran-map-react/map';

// Feed only published markers and matching city records from server props.
export default function DealerMap({markers,cities}:{markers:readonly IranCityMarker[];cities:readonly IranCity[]}){
    const [selected,setSelected]=useState<string>();
    return <IranMap cities={cities} markers={markers} showProvinceCapitals showCities={false}
        showProvinceList={false} selectedMarkerId={selected}
        onMarkerSelect={marker=>setSelected(marker.id)}
        backgroundColor="#e7e7e5" provinceStroke="#fff" capitalColor="#999"
        markerColor="#292929" markerSize={5.5} markerEffect="pulse"
        pulse={{durationMs:2400,scale:2.4,opacity:.34}}/>;
}
