import type {Metadata} from 'next';
import './globals.css';
import {project} from '@/data/project';
export const metadata:Metadata={title:project.title,description:project.subtitle};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
