"use client";
import {X} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import {useEffect,useRef,useState} from "react";
import {mountCommands} from "@/lib/commands-view";

export function Commands({busy,run}:{busy:boolean;run:(action:string)=>void}){
    const [open,setOpen]=useState(false);
    const host=useRef<HTMLDivElement>(null);
    useEffect(()=>{
        function toggle(e:KeyboardEvent){
            if(!busy&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
                e.preventDefault();
                if(!e.repeat)setOpen(value=>!value);
            }
        }
        window.addEventListener("keydown",toggle);
        return ()=>window.removeEventListener("keydown",toggle);
    },[busy]);
    return <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className="command-key" aria-label="Quick commands" aria-keyshortcuts="Control+k Meta+k">⌘ / Ctrl K</Dialog.Trigger>
        <Dialog.Portal><Dialog.Overlay className="command-shade"/>
        <Dialog.Content className="commands" aria-describedby={undefined} onOpenAutoFocus={event=>{
            event.preventDefault();
            mountCommands(host.current!,action=>{setOpen(false);run(action);});
        }}>
            <Dialog.Close aria-label="Close" className="icon-btn"><X aria-hidden="true"/></Dialog.Close>
            <Dialog.Title>Quick commands</Dialog.Title><div ref={host}/>
        </Dialog.Content></Dialog.Portal>
    </Dialog.Root>;
}
