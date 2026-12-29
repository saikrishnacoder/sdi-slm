'use client';
import {useState} from 'react';
import type {AnalysisProject,AnalysisProps} from '../../lib/analysis/models';
import {Tabs} from './common';
import {EnvelopePanel} from './envelope';
import {OccupancyPanel} from './occupancy';
import {WaterPanel} from './water';
import {SolarPanel} from './solar';
import {SimulationPanel} from './simulation';
import {WeatherPanel} from './weather';
import './analysis.css';

const buildingTabs=['Envelope assembly','Water balance','Imported simulation','Occupancy & services'] as const;
export function BuildingAnalysisLab(props:AnalysisProps) {
  const [view,setView]=useState<typeof buildingTabs[number]>('Envelope assembly');
  return <div className="ba"><Tabs items={buildingTabs} value={view} set={setView}/>
    <div hidden={view!==buildingTabs[0]}><div className="ba"><EnvelopePanel {...props}/></div></div>
    <div hidden={view!==buildingTabs[1]}><div className="ba"><WaterPanel {...props}/></div></div>
    <div hidden={view!==buildingTabs[2]}><div className="ba"><SimulationPanel {...props}/></div></div>
    <div hidden={view!==buildingTabs[3]}><div className="ba"><OccupancyPanel {...props}/></div></div></div>;
}
const climateTabs=['Weather dataset','Solar geometry'] as const;
export function ClimateSiteAnalysis(props:AnalysisProps) {
  const [view,setView]=useState<typeof climateTabs[number]>('Weather dataset'),[station,setStation]=useState<AnalysisProject|null>(null);
  return <div className="ba"><Tabs items={climateTabs} value={view} set={setView}/>
    <div hidden={view!==climateTabs[0]}><div className="ba"><WeatherPanel onSave={props.onSave} onLocation={p=>{setStation(p);setView('Solar geometry');}}/></div></div>
    <div hidden={view!==climateTabs[1]}><div className="ba"><SolarPanel key={station?JSON.stringify(station):'project'} {...props} project={{...props.project,...station}}/></div></div></div>;
}
export type {AnalysisProject,AnalysisSnapshot,AnalysisProps} from '../../lib/analysis/models';
