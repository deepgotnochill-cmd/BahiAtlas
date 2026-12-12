"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Cover } from "@/components/cover";
import { Thread } from "@/components/thread";
import { mountCover } from "@/lib/cover-view";

export default function Home() {
  const host = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    if (host.current) mountCover(host.current, controller.signal);
    return () => controller.abort();
  }, []);

  return <div className="neo" ref={host} data-full={full}>
    <Thread/>
    <Cover Link={Link} workspace="/showcase/index.html" full={full} onEdition={setFull}/>
  </div>;
}
