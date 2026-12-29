import type {Metadata} from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/ibm-plex-sans';
import 'katex/dist/katex.min.css';
import './globals.css';
import { LabProvider } from '@/lib/store';
import { Shell } from '@/components/Shell';
export const metadata:Metadata={title:{default:'Dashboard · SDI Building Performance Lab',template:'%s · SDI Building Performance Lab'},description:'A building science workspace for Solar Decathlon India learning, engineering calculations and design comparison.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body><LabProvider><Shell>{children}</Shell></LabProvider></body></html>}
