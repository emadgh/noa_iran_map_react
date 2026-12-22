"use client";
import React, {useMemo, useState} from 'react';
import {iranCities} from '../data/cities';
import {provincePaths} from '../data/provinces';
import {IRAN_MAP_WIDTH, IRAN_MAP_HEIGHT, projectIranCoordinates, resolveIranMarker} from '../geography';
import type {IranCity, IranCityMarker, IranMapProps} from '../types';
import './IranMap.css';

const fontSizes = {xs:10, sm:12, md:14, lg:18, xl:20};
const provinceByCode = new Map<string,(typeof provincePaths)[number]>(provincePaths.map(p=>[p.code,p]));
const cityPoints = iranCities.flatMap(city=>{
    const point = projectIranCoordinates(city.latitude,city.longitude);
    return point ? [{city,...point}] : [];
});
function rgba(hex: string, opacity: number) {
    const raw = hex.replace(/^#/,'');
    const full = raw.length===3 ? raw.split('').map(c=>c+c).join('') : raw;
    if(!/^[0-9a-f]{6}$/i.test(full)) return hex;
    const rgb = [0,2,4].map(i=>parseInt(full.slice(i,i+2),16));
    return `rgba(${rgb.join(',')},${opacity})`;
}
function onKey(event: React.KeyboardEvent<SVGGElement | SVGPathElement>, action: ()=>void) {
    if(event.key==='Enter' || event.key===' ') {event.preventDefault();action();}
}

export default function IranMap({
    data={}, color='#177a6e', backgroundColor='#e8e8e8', tooltipLabel,
    height='100%', listItems=5, showListValue=false, showListTitle=true, showProvinceList=true,
    fontSize='md', styles, showCities=false, markers=[], markerColor='#161616',
    cityColor='#969696', provinceStroke='#ffffff', selectedMarkerId,
    onCitySelect, onMarkerSelect, onProvinceSelect, locale='fa',
}: IranMapProps) {
    const fa = locale==='fa';
    const [activeCity,setActiveCity] = useState<string>();
    const [activeMarker,setActiveMarker] = useState<string>();
    const [hover,setHover] = useState<string>();
    const [activeProvince,setActiveProvince] = useState<string>();
    const resolved = useMemo(()=>markers.flatMap(marker=>{
        const point=resolveIranMarker(marker);
        return point ? [point] : [];
    }),[markers]);
    const provinceName = (code:string) => {
        const p=provinceByCode.get(code);
        return (fa?p?.name:p?.englishName)||code;
    };
    const values = Object.entries(data)
        .filter(([code,value])=>provinceByCode.has(code)&&Number.isFinite(value))
        .sort((a,b)=>b[1]-a[1]);
    const max=Math.max(1,...values.map(([,value])=>value));
    const getColor=(code:string)=>{
        const value=data[code];
        return Number.isFinite(value)&&value>0 ? rgba(color,0.5+value/(max*2)) : backgroundColor;
    };
    const markerId=selectedMarkerId??activeMarker;
    const selected=resolved.find(point=>point.marker.id===markerId);
    const city=activeCity ? iranCities.find(item=>item.id===activeCity) : undefined;
    const activePoint=city && projectIranCoordinates(city.latitude,city.longitude);
    const currentLabel=selected?.label || (showCities&&city?.name);
    const currentDescription=selected?.marker.description || (showCities&&city ? provinceName(city.provinceCode):undefined);
    function selectCity(next:IranCity) {
        setActiveCity(next.id);setActiveMarker(undefined);
        onCitySelect?.(next);
    }
    function selectMarker(marker:IranCityMarker, place?:IranCity) {
        setActiveMarker(marker.id);setActiveCity(undefined);
        onMarkerSelect?.(marker,place);
    }
    function selectProvince(code:string) {
        setActiveProvince(code);onProvinceSelect?.(code);
    }
    const showSidebar=showProvinceList || showCities || resolved.length>0;
    return <div className="noa-iran-map" dir={fa?'rtl':'ltr'} style={{fontSize:fontSizes[fontSize],...styles}}>
        <div className="noa-map-layout">
            <div className="noa-map-canvas" style={{height:height==='100%'?undefined:height}}>
                <svg className="noa-map-svg" viewBox={`-12 -12 ${IRAN_MAP_WIDTH+24} ${IRAN_MAP_HEIGHT+24}`} xmlns="http://www.w3.org/2000/svg"
                    role="group" aria-label={fa?'نقشه ایران':'Map of Iran'} preserveAspectRatio="xMidYMid meet">
                    <g className="noa-provinces">
                        {provincePaths.map(p=>{
                            const title=provinceName(p.code), value=data[p.code];
                            const label=Number.isFinite(value)&&value>0 ? `${title} • ${tooltipLabel??(fa?'تراکم':'Value')}: ${value}` : title;
                            return <path key={p.code} d={p.path} fill={getColor(p.code)} fillRule="evenodd" stroke={provinceStroke}
                                strokeWidth=".65" vectorEffect="non-scaling-stroke" className="noa-province"
                                data-province-code={p.code}
                                role={onProvinceSelect?'button':undefined} tabIndex={onProvinceSelect?0:undefined}
                                aria-label={label} aria-pressed={onProvinceSelect?activeProvince===p.code:undefined}
                                onClick={onProvinceSelect?()=>selectProvince(p.code):undefined}
                                onKeyDown={onProvinceSelect?event=>onKey(event,()=>selectProvince(p.code)):undefined}
                                onPointerEnter={()=>setHover(label)} onPointerLeave={()=>setHover(undefined)}>
                                <title>{label}</title>
                            </path>;
                        })}
                    </g>
                    {showCities&&<g className="noa-city-points" aria-label={fa?'شهرها':'Cities'}>
                        {cityPoints.map(({city,x,y})=><circle key={city.id} className="noa-city" cx={x} cy={y} r="1.8"
                            fill={cityColor} data-city-id={city.id} onClick={()=>selectCity(city)}
                            onPointerEnter={()=>setHover(city.name)} onPointerLeave={()=>setHover(undefined)}>
                            <title>{city.name}</title>
                        </circle>)}
                    </g>}
                    {showCities&&activePoint&&<circle cx={activePoint.x} cy={activePoint.y} r="5" fill={cityColor} stroke="white" strokeWidth="1.5" pointerEvents="none"/>}
                    <g aria-label={fa?'نشانگرها':'Markers'}>
                        {resolved.map(({marker,city,x,y,label})=><g key={marker.id} transform={`translate(${x} ${y})`} className="noa-marker"
                            role="button" tabIndex={0} aria-label={label} aria-pressed={marker.id===markerId} data-marker-id={marker.id}
                            onClick={()=>selectMarker(marker,city)} onKeyDown={event=>onKey(event,()=>selectMarker(marker,city))}
                            onPointerEnter={()=>setHover(label)} onPointerLeave={()=>setHover(undefined)}
                            onFocus={()=>setHover(label)} onBlur={()=>setHover(undefined)}>
                            <title>{label}</title>
                            <circle className="noa-marker-hitarea" r="16" fill="transparent"/>
                            <circle className="noa-marker-dot" r={marker.id===markerId?6:4.5} fill={marker.color??markerColor} stroke="white" strokeWidth="1.4"/>
                        </g>)}
                    </g>
                </svg>
                {hover&&<span className="noa-map-hover" aria-hidden="true">{hover}</span>}
            </div>
            {showSidebar&&<aside className="noa-map-sidebar">
                {showCities&&<label className="noa-city-picker">{fa?'انتخاب شهر':'Select a city'}
                    <select value={activeCity??''} onChange={event=>{
                        const next=iranCities.find(item=>item.id===event.target.value);
                        if(next)selectCity(next);else setActiveCity(undefined);
                    }}>
                        <option value="">{fa?'شهر موردنظر':'Choose a city'}</option>
                        {provincePaths.map(province=><optgroup key={province.code} label={provinceName(province.code)}>
                            {iranCities.filter(item=>item.provinceCode===province.code).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
                        </optgroup>)}
                    </select>
                </label>}
                {currentLabel&&<div className="noa-map-selection" role="status"><strong>{currentLabel}</strong>
                    {currentDescription&&<div>{currentDescription}</div>}
                </div>}
                {resolved.length>0&&<ul className="noa-marker-list">
                    {resolved.map(({marker,city,label})=><li key={marker.id}>
                        <button type="button" aria-pressed={marker.id===markerId} onClick={()=>selectMarker(marker,city)}>
                            <span className="noa-list-dot" style={{backgroundColor:marker.color??markerColor}}/>{label}
                        </button>
                    </li>)}
                </ul>}
                {showProvinceList&&<>
                    {showListTitle&&<strong>{fa?'استان های کشور':'Provinces'}</strong>}
                    <ul className="noa-province-list">
                        {values.slice(0,listItems).map(([code,value])=><li key={code}>
                            <span className="noa-list-dot" style={{backgroundColor:getColor(code)}}/>
                            <span>{provinceName(code)}</span>{showListValue&&<span>{value}</span>}
                        </li>)}
                    </ul>
                </>}
            </aside>}
        </div>
        <small className="noa-map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> (ODbL 1.0) · <a href="https://github.com/arnpacc/iran-city-coordinates" target="_blank" rel="noreferrer">{fa?'مختصات شهرها':'City coordinates'}</a></small>
    </div>;
}
