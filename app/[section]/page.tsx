import {notFound} from 'next/navigation';
import {pages} from '@/lib/routes';
import {Section} from '@/components/Section';
export const dynamicParams=false;
export function generateStaticParams(){return pages.filter(p=>p.id).map(p=>({section:p.id}))}
export async function generateMetadata({params}:{params:Promise<{section:string}>}){const {section}=await params;return {title:pages.find(p=>p.id===section)?.title}}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!pages.some(p=>p.id===section))notFound();return <Section id={section}/>}
