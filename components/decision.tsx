"use client";
import {useEffect, useRef} from "react";
import {mountDecision} from "@/lib/decision-view";
import type {report} from "@/lib/finance";

export function Decision({summary, setBudget}: {summary: ReturnType<typeof report>; setBudget: () => void}) {
    const host = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (host.current) mountDecision(host.current, summary, setBudget);
    }, [summary, setBudget]);
    return <div ref={host}><p role="status">Preparing your monthly plan…</p></div>;
}
