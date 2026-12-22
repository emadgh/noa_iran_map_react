"use client";
import React,{useState} from 'react';
import {IranMap,findIranCities,type IranCityMarker} from '../src';
// These are example city-center markers, not actual dealers.
const markers: IranCityMarker[] = ['مشهد','تهران','ارومیه','بندر انزلی','دزفول','کاشمر','شیراز','اصفهان','بندرعباس'].flatMap(name=>{
    const city=findIranCities(name)[0];
    return city?[{id:city.id,cityId:city.id,label:city.name,description:'نقطه نمونه؛ نمایندگی واقعی نیست'}]:[];
});
export default function DealerMap(){
    const [selected,setSelected]=useState<string>();
    return <IranMap markers={markers} showCities={false} showProvinceList={false}
        selectedMarkerId={selected} onMarkerSelect={m=>setSelected(m.id)}
        backgroundColor="#e5e5e5" provinceStroke="#fff" markerColor="#292929"/>;
}
