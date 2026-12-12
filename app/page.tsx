"use client";
import {useEffect,useRef,useState} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {folios,editions} from "@/lib/landing";
import {mountCover,selectEdition} from "@/lib/cover-view";
import {Thread} from "@/components/thread";

const {header,pages}=folios();
const reveal={hidden:{opacity:0,y:28,scale:.985},shown:{opacity:1,y:0,scale:1,transition:{duration:.58}}};
function Switch(){
    const [active,setActive]=useState(0);
    const reduced=useReducedMotion();
    return <div className="switch">{editions.map((label,i)=>
        <button key={label} aria-pressed={active===i} onClick={event=>{
            setActive(i);
            selectEdition(event.currentTarget.closest<HTMLElement>(".neo")!,!!i);
        }}>{i===active&&<motion.i layoutId={reduced?undefined:"edition-pill"} transition={{type:"spring",stiffness:380,damping:32}}/>}{label}</button>
    )}</div>;
}

export default function Home(){
    const host=useRef<HTMLDivElement>(null);
    const reduced=useReducedMotion();
    useEffect(()=>{
        mountCover(host.current!);
        selectEdition(host.current!,false);
    },[]);
    return <div className="neo" ref={host}><Thread/><div dangerouslySetInnerHTML={{__html:header}}/>
        <main>{pages.map(({id,parts})=><motion.section key={id} id={id} className="leaf wrap"
            initial={reduced?false:"hidden"} whileInView="shown" animate={reduced?"shown":undefined}
            viewport={{once:true,amount:0.2}} variants={{shown:{transition:{staggerChildren:reduced?0:.1}}}}>
            <svg className="rule" aria-hidden preserveAspectRatio="none" viewBox="0 0 100 2">
                <motion.path d="M0 1H100" variants={{hidden:{pathLength:0},shown:{pathLength:1,transition:{duration:reduced?0:.85}}}}/>
            </svg>
            {parts.map((part,i)=>part==="switch"?<motion.div className="piece" variants={reduced?{}:reveal} key={i}><Switch/></motion.div>:
                <motion.div key={i} className="piece" variants={reduced?{}:reveal} dangerouslySetInnerHTML={{__html:part}}/>)}
        </motion.section>)}</main>
    </div>;
}
