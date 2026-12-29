import { LayoutDashboard, BookOpen, Calculator, FunctionSquare, Layers3, Sun, Boxes, LibraryBig, Lightbulb, FolderOpen, GitCompareArrows, FileOutput, GraduationCap, Settings2 } from 'lucide-react';
export const pages = [
 {id:'', title:'Dashboard', icon:LayoutDashboard, group:'Workspace'},
 {id:'projects',title:'Project workspace',icon:FolderOpen,group:'Workspace'},
 {id:'library',title:'SLM library',icon:BookOpen,group:'Learning'},
 {id:'formulas',title:'Formula library',icon:FunctionSquare,group:'Learning'},
 {id:'study',title:'Study & revision',icon:GraduationCap,group:'Learning'},
 {id:'calculators',title:'Engineering calculators',icon:Calculator,group:'Engineering'},
 {id:'analysis',title:'Building analysis lab',icon:Layers3,group:'Engineering'},
 {id:'climate',title:'Climate & site',icon:Sun,group:'Engineering'},
 {id:'scenarios',title:'Scenario comparison',icon:GitCompareArrows,group:'Engineering'},
 {id:'materials',title:'Materials database',icon:Boxes,group:'Resources'},
 {id:'standards',title:'Standards & references',icon:LibraryBig,group:'Resources'},
 {id:'strategies',title:'Design strategies',icon:Lightbulb,group:'Resources'},
 {id:'reports',title:'Reports & exports',icon:FileOutput,group:'Resources'},
 {id:'settings',title:'Settings',icon:Settings2,group:''},
] as const;
export const href=(section:string,item?:string)=>'/'+(section?section+'/':'')+(item?'?item='+encodeURIComponent(item):'');
