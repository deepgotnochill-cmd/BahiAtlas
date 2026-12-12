"use client";
import {motion,useScroll,useSpring,useReducedMotion} from "framer-motion";

export function Thread(){
    const {scrollYProgress}=useScroll();
    const scaleY=useSpring(scrollYProgress,{stiffness:140,damping:27});
    return <div className="thread" aria-hidden><motion.i style={{scaleY:useReducedMotion()?scrollYProgress:scaleY}}/></div>;
}
