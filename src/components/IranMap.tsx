"use client";
import React, {useEffect,useMemo,useRef,useState} from 'react';
import {iranProvinceCapitals} from '../data/capitals';
import {provincePaths} from '../data/provinces';
import {IRAN_MAP_WIDTH, IRAN_MAP_HEIGHT, projectIranCoordinates, resolveIranMarker} from '../geography';
import type {IranCity, IranCityMarker, IranMapProps} from '../types';
import {MapPoint,pointSize} from './MapPoint';
import './IranMap.css';

const fontSizes={xs:10,sm:12,md:14,lg:18,xl:20};
const provinceByCode=new Map<string,(typeof provincePaths)[number]>(provincePaths.map(p=>[p.code,p]));
const emptyCities:readonly IranCity[]=[];
const emptyMarkers:readonly IranCityMarker[]=[];
function rgba(hex:string,opacity:number) {
    const raw=hex.replace(/^#/,'');
    const full=raw.length===3?raw.split('').map(c=>c+c).join(''):raw;
    if(!/^[0-9a-f]{6}$/i.test(full))return hex;
    return `rgba(${[0,2,4].map(i=>parseInt(full.slice(i,i+2),16)).join(',')},${opacity})`;
}

export default function IranMap({
    data={},color='#177a6e',backgroundColor='#e8e8e8',tooltipLabel,
    height='100%',listItems=5,showListValue=false,showListTitle=true,showProvinceList=true,
    showMarkerList=true,showCityPicker,showSelection=true,fontSize='md',styles,
    cities=emptyCities,showCities=false,showProvinceCapitals=false,hideCoveredCapitals=true,
    markers=emptyMarkers,markerColor='#161616',capitalColor='#929292',cityColor='#969696',
    provinceStroke='#ffffff',markerShape='dot',markerSize=4.5,markerEffect='none',pulse,
    animateMarkers=true,tooltipMode='builtin',renderMarkerIcon,renderPointTrigger,selectedMarkerId,
    onCitySelect,onMarkerSelect,onProvinceSelect,locale='fa',
}:IranMapProps) {
    const fa=locale==='fa';
    const [activeCity,setActiveCity]=useState<string>();
    const [activeMarker,setActiveMarker]=useState<string>();
    const [hover,setHover]=useState<{text:string;x:number;y:number}>();
    const [activeProvince,setActiveProvince]=useState<string>();
    const [inView,setInView]=useState(true);
    const [visible,setVisible]=useState(true);
    const canvas=useRef<HTMLDivElement>(null);
    useEffect(()=>{
        const el=canvas.current;
        const observer=el&&typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>setInView(entries.some(e=>e.isIntersecting))):undefined;
        if(observer&&el)observer.observe(el);
        const update=()=>setVisible(!document.hidden);
        const resize=()=>setHover(undefined);
        update();
        document.addEventListener('visibilitychange',update);
        window.addEventListener('resize',resize);
        return ()=>{observer?.disconnect();document.removeEventListener('visibilitychange',update);window.removeEventListener('resize',resize)};
    },[]);
    const cityById=useMemo(()=>new Map([...iranProvinceCapitals,...cities].map(city=>[city.id,city])),[cities]);
    const resolved=useMemo(()=>markers.flatMap(marker=>{
        const point=resolveIranMarker(marker,cityById);
        return point?[point]:[];
    }),[markers,cityById]);
    const covered=useMemo(()=>new Set(resolved.map(p=>p.marker.cityId).filter(Boolean)),[resolved]);
    const visibleCities=useMemo(()=>{
        const points=new Map<string,{city:IranCity;capital:boolean}>();
        if(showCities)cities.forEach(city=>points.set(city.id,{city,capital:false}));
        if(showProvinceCapitals)iranProvinceCapitals.forEach(city=>points.set(city.id,{city,capital:true}));
        return [...points.values()].filter(p=>!(p.capital&&hideCoveredCapitals&&covered.has(p.city.id)));
    },[cities,showCities,showProvinceCapitals,hideCoveredCapitals,covered]);
    const cityPoints=useMemo(()=>visibleCities.flatMap(({city,capital})=>{
        const point=projectIranCoordinates(city.latitude,city.longitude);
        return point?[{city,capital,...point}]:[];
    }),[visibleCities]);
    const provinceName=(code:string)=>{
        const p=provinceByCode.get(code);return (fa?p?.name:p?.englishName)||code;
    };
    const values=Object.entries(data).filter(([code,value])=>provinceByCode.has(code)&&Number.isFinite(value)).sort((a,b)=>b[1]-a[1]);
    const max=Math.max(1,...values.map(([,value])=>value));
    const getColor=(code:string)=>Number.isFinite(data[code])&&data[code]>0?rgba(color,.5+data[code]/(max*2)):backgroundColor;
    const markerId=selectedMarkerId??activeMarker;
    const selected=resolved.find(point=>point.marker.id===markerId);
    const city=activeCity&&!selected?cityPoints.find(p=>p.city.id===activeCity)?.city:undefined;
    const currentLabel=selected?.label||city?.name;
    const currentDescription=selected?.marker.description||(city?provinceName(city.provinceCode):undefined);
    const picker=showCityPicker??showCities;
    function selectCity(next:IranCity){setActiveCity(next.id);setActiveMarker(undefined);onCitySelect?.(next);}
    function selectMarker(marker:IranCityMarker,place?:IranCity){setActiveMarker(marker.id);setActiveCity(undefined);onMarkerSelect?.(marker,place);}
    function selectProvince(code:string){setActiveProvince(code);onProvinceSelect?.(code);}
    function showHover(text:string,anchor:SVGElement){
        const bounds=canvas.current?.getBoundingClientRect(),target=anchor.getBoundingClientRect();
        if(bounds)setHover({text,x:Math.max(0,Math.min(bounds.width,target.left+target.width/2-bounds.left)),y:Math.max(0,target.top-bounds.top)});
    }
    const clearHover=()=>setHover(undefined);
    const showSidebar=showProvinceList||(picker&&cityPoints.length>0)||(showSelection&&(resolved.length>0||cityPoints.length>0))||(showMarkerList&&resolved.length>0);
    return <div className="noa-iran-map" dir={fa?'rtl':'ltr'} style={{fontSize:fontSizes[fontSize],...styles}} data-motion={animateMarkers&&inView&&visible?'active':'paused'}>
        <div className="noa-map-layout">
            <div ref={canvas} className="noa-map-canvas" style={{height:height==='100%'?undefined:height}} onPointerLeave={clearHover}>
                <svg className="noa-map-svg" viewBox={`-12 -12 ${IRAN_MAP_WIDTH+24} ${IRAN_MAP_HEIGHT+24}`} xmlns="http://www.w3.org/2000/svg"
                    role="group" aria-label={fa?'نقشه ایران':'Map of Iran'} preserveAspectRatio="xMidYMid meet">
                    <g className="noa-provinces">
                        {provincePaths.map(p=>{
                            const title=provinceName(p.code),value=data[p.code];
                            const label=Number.isFinite(value)&&value>0?`${title} • ${tooltipLabel??(fa?'تراکم':'Value')}: ${value}`:title;
                            return <path key={p.code} d={p.path} fill={getColor(p.code)} fillRule="evenodd" stroke={provinceStroke}
                                strokeWidth=".65" vectorEffect="non-scaling-stroke" className="noa-province" data-province-code={p.code}
                                role={onProvinceSelect?'button':undefined} tabIndex={onProvinceSelect?0:undefined}
                                aria-label={label} aria-pressed={onProvinceSelect?activeProvince===p.code:undefined}
                                onClick={onProvinceSelect?()=>selectProvince(p.code):undefined}
                                onKeyDown={onProvinceSelect?event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectProvince(p.code)}}:undefined}
                                onPointerEnter={tooltipMode==='builtin'?event=>showHover(label,event.currentTarget):undefined}
                                onPointerLeave={tooltipMode==='builtin'?clearHover:undefined}>
                                {tooltipMode==='native'&&<title>{label}</title>}
                            </path>;
                        })}
                    </g>
                    {cityPoints.length>0&&<g className="noa-city-points" aria-label={fa?'شهرها':'Cities'}>
                        {cityPoints.map(({city,capital,x,y})=><MapPoint key={city.id} id={city.id} x={x} y={y}
                            point={{kind:capital?'capital':'city',city,label:city.name,description:provinceName(city.provinceCode),selected:activeCity===city.id,color:capital?capitalColor:cityColor,size:capital?3.2:1.8}}
                            shape="dot" effect="none" tooltipMode={tooltipMode} wrapTrigger={renderPointTrigger}
                            keyboard={capital||!picker} onSelect={()=>selectCity(city)} onHover={showHover} onClear={clearHover}/>)}
                    </g>}
                    <g aria-label={fa?'نشانگرها':'Markers'}>
                        {resolved.map(({marker,city,x,y,label})=><MapPoint key={marker.id} id={marker.id} x={x} y={y}
                            point={{kind:'marker',marker,city,label,description:marker.description,selected:marker.id===markerId,color:marker.color??markerColor,size:pointSize(marker.size,pointSize(markerSize,4.5))}}
                            shape={marker.shape??markerShape} effect={marker.effect??markerEffect} pulse={{...pulse,...marker.pulse}}
                            tooltipMode={tooltipMode} tooltip={marker.tooltip} renderIcon={renderMarkerIcon} wrapTrigger={renderPointTrigger}
                            onSelect={()=>selectMarker(marker,city)} onHover={showHover} onClear={clearHover}/>)}
                    </g>
                </svg>
                {hover&&<span className="noa-map-hover" style={{left:`clamp(70px, ${hover.x}px, calc(100% - 70px))`,top:Math.max(36,hover.y)}} aria-hidden="true">{hover.text}</span>}
            </div>
            {showSidebar&&<aside className="noa-map-sidebar">
                {picker&&cityPoints.length>0&&<label className="noa-city-picker">{fa?'انتخاب شهر':'Select a city'}
                    <select value={city?.id??''} onChange={event=>{const next=cityById.get(event.target.value);if(next)selectCity(next);else setActiveCity(undefined)}}>
                        <option value="">{fa?'شهر موردنظر':'Choose a city'}</option>
                        {provincePaths.map(province=>{
                            const group=cityPoints.filter(p=>p.city.provinceCode===province.code);
                            return group.length?<optgroup key={province.code} label={provinceName(province.code)}>
                                {group.map(({city})=><option key={city.id} value={city.id}>{city.name}</option>)}
                            </optgroup>:null;
                        })}
                    </select>
                </label>}
                {showSelection&&currentLabel&&<div className="noa-map-selection" role="status"><strong>{currentLabel}</strong>{currentDescription&&<div>{currentDescription}</div>}</div>}
                {showMarkerList&&resolved.length>0&&<ul className="noa-marker-list">{resolved.map(({marker,city,label})=><li key={marker.id}>
                    <button type="button" aria-pressed={marker.id===markerId} onClick={()=>selectMarker(marker,city)}><span className="noa-list-dot" style={{backgroundColor:marker.color??markerColor}}/>{label}</button>
                </li>)}</ul>}
                {showProvinceList&&<>{showListTitle&&<strong>{fa?'استان های کشور':'Provinces'}</strong>}
                    <ul className="noa-province-list">{values.slice(0,listItems).map(([code,value])=><li key={code}><span className="noa-list-dot" style={{backgroundColor:getColor(code)}}/><span>{provinceName(code)}</span>{showListValue&&<span>{value}</span>}</li>)}</ul>
                </>}
            </aside>}
        </div>
        <small className="noa-map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> (ODbL 1.0) · <a href="https://github.com/arnpacc/iran-city-coordinates" target="_blank" rel="noreferrer">{fa?'مختصات شهرها':'City coordinates'}</a></small>
    </div>;
}
