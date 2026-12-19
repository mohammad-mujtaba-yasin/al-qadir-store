// Logic only, nothing to restyle. Loads Bottle3D on the client only (ssr:false), so server HTML and the
// first-load JS never include it. The placeholder keeps the same box so nothing shifts.

"use client";

import dynamic from "next/dynamic";
import BottleMark from "@/components/BottleMark";

const Bottle3DLazy = dynamic(() => import("@/components/Bottle3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-bone/40" aria-hidden="true">
      <BottleMark className="h-3/4 w-auto" />
    </div>
  ),
});

export default Bottle3DLazy;
