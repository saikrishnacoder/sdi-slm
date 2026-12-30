import type {Metadata} from 'next';
import {sdiBrand} from '@/lib/brand';
import '@fontsource-variable/manrope';
import '@fontsource-variable/ibm-plex-sans';
import 'katex/dist/katex.min.css';
import './globals.css';
import { LabProvider } from '@/lib/store';
import { Shell } from '@/components/Shell';
export const metadata:Metadata={icons:{icon:{url:sdiBrand.logo,type:'image/png'}},title:{default:'Dashboard · SDI Building Performance Lab',template:'%s · SDI Building Performance Lab'},description:'Shared Solar Decathlon India self-learning modules, original study guides and engineering exercises.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body><LabProvider><Shell>{children}</Shell></LabProvider></body></html>}
