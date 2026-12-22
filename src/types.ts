import type React from "react";

export interface IranCity {
    id: string;
    name: string;
    /** Legacy province code (Alborz is IR-32). */
    provinceCode: string;
    latitude: number;
    longitude: number;
}
export type IranMarkerEffect = "none" | "pulse" | "beacon";
export type IranMarkerShape = "dot" | "pin" | "diamond" | "square" | "star";
export type IranTooltipMode = "builtin" | "native" | "none";
export interface IranPulseOptions {
    color?: string;
    durationMs?: number;
    /** Ring expansion factor, 1.2–4. */
    scale?: number;
    /** Maximum ring opacity, 0–0.8. */
    opacity?: number;
    delayMs?: number;
}
export interface IranCityMarker {
    id: string;
    /** Resolve in server code, or against the small list of cities passed to the map. */
    cityId?: string;
    /** Both exact coordinates are required when overriding a city center. */
    latitude?: number;
    longitude?: number;
    label?: string;
    description?: string;
    color?: string;
    /** SVG marker radius, in map units. */
    size?: number;
    shape?: IranMarkerShape;
    effect?: IranMarkerEffect;
    pulse?: IranPulseOptions;
    /** Alternative tooltip copy, or false to suppress it. */
    tooltip?: string | false;
}
export interface IranPointContext {
    kind: "marker" | "capital" | "city";
    city?: IranCity;
    marker?: IranCityMarker;
    label: string;
    description?: string;
    selected: boolean;
    color: string;
    size: number;
}
export interface IranPointTriggerContext extends IranPointContext {
    /** A single focusable HTML button anchored to the SVG via foreignObject. Slot it directly (e.g. ReUI TooltipTrigger render={trigger}). */
    trigger: React.ReactElement;
}
export interface IranMapProps {
    data?: Record<string, number>;
    color?: string;
    backgroundColor?: string;
    tooltipLabel?: string;
    height?: string;
    listItems?: number;
    showListValue?: boolean;
    showListTitle?: boolean;
    showProvinceList?: boolean;
    showMarkerList?: boolean;
    showCityPicker?: boolean;
    showSelection?: boolean;
    fontSize?: "xs" | "sm" | "md" | "lg" | "xl";
    styles?: React.CSSProperties;
    /** Only these city records are available to the lean client entry. */
    cities?: readonly IranCity[];
    showCities?: boolean;
    showProvinceCapitals?: boolean;
    /** Do not draw a second capital point for a supplied marker in that city. */
    hideCoveredCapitals?: boolean;
    markers?: readonly IranCityMarker[];
    markerColor?: string;
    capitalColor?: string;
    cityColor?: string;
    provinceStroke?: string;
    markerShape?: IranMarkerShape;
    markerSize?: number;
    markerEffect?: IranMarkerEffect;
    pulse?: IranPulseOptions;
    /** Pause all marker effects; system reduced-motion is always honored. */
    animateMarkers?: boolean;
    tooltipMode?: IranTooltipMode;
    /** Customize the icon with SVG children positioned around (0,0). Undefined keeps default. */
    renderMarkerIcon?: (point: IranPointContext) => React.ReactNode | undefined;
    /** Wrap the existing focusable HTML trigger with your own tooltip provider/slot. */
    renderPointTrigger?: (point: IranPointTriggerContext) => React.ReactNode;
    selectedMarkerId?: string;
    onCitySelect?: (city: IranCity) => void;
    onMarkerSelect?: (marker: IranCityMarker, city?: IranCity) => void;
    onProvinceSelect?: (code: string) => void;
    locale?: "fa" | "en";
}
