import curriculum from '@/data/curriculum.json';
import type { LucideIcon } from 'lucide-react';
import { Zap,Layers3,Sun,Wind,Thermometer,AirVent,Fan,Droplets,ShieldCheck,Coins,Leaf,Activity } from 'lucide-react';
export type Block={type:string;text:string;rows?:string[][];sourceIds:string[]};
export type StudyModule={id:string;title:string;shortTitle:string;description:string;objectives:string[];revision:string[];applications:string[];sections:{id:string;title:string;blocks:Block[];sourceIds:string[]}[];questions:{prompt:string;answer:string;choices:string[];difficulty:string;explanation:string}[];sourceIds:string[]};
export type DocSource={id:string;title:string;filename:string;url:string;moduleIds:string[];paragraphs:number;tables:number;bytes:number};
export const modules:StudyModule[]=curriculum.modules;
export const sources:DocSource[]=curriculum.sources;
export const moduleInfo:Record<string,[LucideIcon,string]>={energy:[Zap,'amber'],'heat-transfer':[Layers3,'clay'],'passive-design':[Sun,'amber'],'thermal-comfort':[Thermometer,'clay'],'operative-temperature':[Activity,'clay'],'indoor-air-quality':[Wind,'sky'],'hvac-design':[AirVent,'sky'],'mechanical-hvac':[Fan,'sky'],water:[Droplets,'sky'],resilience:[ShieldCheck,'mint'],cost:[Coins,'amber'],'embodied-carbon':[Leaf,'mint']};
