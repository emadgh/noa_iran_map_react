"use client";
import React from 'react';
import IranMap from './IranMap';
import {iranCities} from '../data/cities';
import type {IranMapProps} from '../types';
/** Backward compatible 1.1 entry; imports the full city directory by design. */
export default function FullIranMap(props:IranMapProps) {
    return <IranMap {...props} cities={props.cities??iranCities}/>;
}
