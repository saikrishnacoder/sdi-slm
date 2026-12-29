'use client';
import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type {ReactNode} from 'react';
export function Dialog({open,onOpenChange,title,description,children}:{open:boolean;onOpenChange:(v:boolean)=>void;title:string;description?:string;children:ReactNode}){
 return <D.Root open={open} onOpenChange={onOpenChange}><D.Portal><D.Overlay className="dialog-overlay"/><D.Content className="dialog-card" aria-describedby={description?'dialog-description':undefined}><div className="row between"><D.Title>{title}</D.Title><D.Close className="icon-btn" aria-label="Close dialog"><X size={19}/></D.Close></div>{description&&<D.Description id="dialog-description">{description}</D.Description>}{children}</D.Content></D.Portal></D.Root>
}
