import type React from "react";

export interface IranCity {
    /** Stable city identifier; names can be shared by different provinces. */
    id: string;
    name: string;
    /** Province code used by the existing Noa map API. */
    provinceCode: string;
    latitude: number;
    longitude: number;
}

export interface IranCityMarker {
    id: string;
    /** Use iranCities/findIranCities for approximate city-center placement. */
    cityId?: string;
    /** Optional exact coordinates override the city center (both required). */
    latitude?: number;
    longitude?: number;
    label?: string;
    description?: string;
    color?: string;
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
    fontSize?: "xs" | "sm" | "md" | "lg" | "xl";
    styles?: React.CSSProperties;
    /** Draw city centers without municipal or county boundaries. */
    showCities?: boolean;
    markers?: readonly IranCityMarker[];
    markerColor?: string;
    cityColor?: string;
    provinceStroke?: string;
    selectedMarkerId?: string;
    onCitySelect?: (city: IranCity) => void;
    onMarkerSelect?: (marker: IranCityMarker, city?: IranCity) => void;
    onProvinceSelect?: (code: string) => void;
    /** Optional Persian/English interface copy; city names are Persian. */
    locale?: "fa" | "en";
}
