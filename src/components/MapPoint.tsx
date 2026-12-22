import React from 'react';
import type {IranMarkerEffect,IranMarkerShape,IranPointContext,IranPulseOptions,IranTooltipMode,IranPointTriggerContext} from '../types';

function number(value:number|undefined,fallback:number,min:number,max:number) {
    return typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
}
export function pointSize(value:number|undefined,fallback:number) {
    return number(value,fallback,1.5,24);
}
export function markerVisual(shape:IranMarkerShape,size:number,color:string) {
    const common={fill:color,stroke:'#fff',strokeWidth:1.3,strokeLinejoin:'round' as const,className:'noa-marker-dot'};
    switch(shape) {
        case 'pin': return <g><path d={`M0 ${size} C${-size*.6} 0 ${-size} ${-size*.35} ${-size} ${-size} A${size} ${size} 0 1 1 ${size} ${-size} C${size} ${-size*.35} ${size*.6} 0 0 ${size}Z`} {...common}/><circle cy={-size} r={Math.max(1.2,size*.26)} fill="#fff"/></g>;
        case 'square': return <rect x={-size} y={-size} width={size*2} height={size*2} rx={size*.2} {...common}/>;
        case 'diamond': return <path d={`M0 ${-size*1.2} L${size*1.2} 0 0 ${size*1.2} ${-size*1.2} 0Z`} {...common}/>;
        case 'star': {
            const points=Array.from({length:10},(_,i)=>{
                const angle=-Math.PI/2+i*Math.PI/5,radius=size*(i%2===0?1.28:.54);
                return `${Math.cos(angle)*radius},${Math.sin(angle)*radius}`;
            }).join(' ');
            return <polygon points={points} {...common}/>;
        }
        default: return <circle r={size} {...common}/>;
    }
}
type CSSVars=React.CSSProperties&Record<`--${string}`,string|number>;
export function PointPulse({effect,options,size,color}:{effect:IranMarkerEffect;options?:IranPulseOptions;size:number;color:string}) {
    if(effect==='none')return null;
    const duration=number(options?.durationMs,effect==='beacon'?2600:2200,1400,12000);
    const style:CSSVars={
        '--noa-pulse-duration':duration+'ms',
        '--noa-pulse-scale':number(options?.scale,effect==='beacon'?2.8:2.3,1.2,4),
        '--noa-pulse-opacity':number(options?.opacity,.42,0,.8),
        '--noa-pulse-delay':number(options?.delayMs,0,-12000,12000)+'ms',
        '--noa-pulse-secondary-delay':(number(options?.delayMs,0,-12000,12000)-duration/2)+'ms',
    };
    return <g className="noa-point-pulses" style={style} aria-hidden="true" pointerEvents="none">
        <circle className="noa-point-pulse" r={size+1.5} fill="none" stroke={options?.color??color} strokeWidth="1.2"/>
        {effect==='beacon'&&<circle className="noa-point-pulse noa-point-pulse-secondary" r={size+1.5} fill="none" stroke={options?.color??color} strokeWidth="1.2"/>}
    </g>;
}
interface PointProps {
    point:IranPointContext;id:string;x:number;y:number;shape:IranMarkerShape;effect:IranMarkerEffect;
    pulse?:IranPulseOptions;tooltipMode:IranTooltipMode;
    renderIcon?:(point:IranPointContext)=>React.ReactNode|undefined;
    wrapTrigger?:(point:IranPointTriggerContext)=>React.ReactNode;
    onSelect:()=>void;
    onHover:(text:string,anchor:SVGGElement)=>void;
    onClear:()=>void;
    keyboard?:boolean;
    tooltip?:string|false;
}
export function MapPoint({point,id,x,y,shape,effect,pulse,tooltipMode,renderIcon,wrapTrigger,onSelect,onHover,onClear,keyboard=true,tooltip}:PointProps) {
    const label=point.label,text=tooltip===false?false:tooltip??label;
    const custom=text!==false&&!!wrapTrigger;
    const builtin=text!==false&&!custom&&tooltipMode==='builtin';
    const icon=renderIcon?.(point);
    const marker=point.kind==='marker',capital=point.kind==='capital';
    const className=marker?'noa-marker':capital?'noa-capital':'noa-city-point';
    const hitSize=marker?Math.max(point.size+5,12):capital?10:3.5;
    const trigger=<button type="button" className="noa-html-point-trigger" aria-label={label}
        aria-pressed={point.selected} tabIndex={keyboard?0:-1} onClick={onSelect}/>;
    // Base UI and similar libraries require an HTMLElement anchor. An SVG <g> is
    // not an HTMLElement; an HTML button inside foreignObject is a valid SVG
    // child and retains the map's coordinate transform and native keyboard events.
    return <g transform={`translate(${x} ${y})`} className={className}
        role={custom?undefined:"button"} tabIndex={custom?undefined:keyboard?0:undefined}
        aria-label={custom?undefined:label} aria-pressed={point.selected}
        data-marker-id={marker?id:undefined} data-city-id={!marker?id:undefined} data-capital-id={capital?id:undefined}
        data-effect={marker?effect:undefined}
        onClick={custom?undefined:onSelect}
        onKeyDown={custom?undefined:event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onSelect()}}}
        onPointerEnter={builtin?event=>onHover(text as string,event.currentTarget):undefined}
        onPointerLeave={builtin?onClear:undefined}
        onFocus={builtin?event=>onHover(text as string,event.currentTarget):undefined}
        onBlur={builtin?onClear:undefined}>
        {!custom&&text!==false&&tooltipMode==='native'&&<title>{text}</title>}
        <circle className="noa-marker-hitarea" r={hitSize} fill="transparent"/>
        {marker&&<PointPulse effect={effect} options={pulse} size={point.size} color={point.color}/>}
        <g className="noa-point-icon" aria-hidden="true" pointerEvents="none">
            {icon===undefined?markerVisual(shape,point.size,point.color):icon}
        </g>
        {custom&&<foreignObject x={-hitSize} y={-hitSize} width={hitSize*2} height={hitSize*2} className="noa-point-foreign">
            <div className="noa-point-anchor">{wrapTrigger!({...point,trigger})}</div>
        </foreignObject>}
    </g>;
}
