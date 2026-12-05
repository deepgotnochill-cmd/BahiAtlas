"use client";
import {useEffect,useRef} from "react";
import {mountMonthbook} from "@/lib/monthbook-view";
import {today,type Ledger} from "@/lib/finance";
export function Monthbook({data,month}:{data:Ledger;month:string}){
    const host=useRef<HTMLDivElement>(null);
    useEffect(()=>{if(host.current)mountMonthbook(host.current,data,month,today())},[data,month]);
    return <div ref={host}/>;
}
