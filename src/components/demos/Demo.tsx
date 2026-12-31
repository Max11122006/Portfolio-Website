"use client";

import dynamic from "next/dynamic";
import type { DemoId } from "@/data/projects";

const Loading = () => (
  <div className="demo flex min-h-[420px] items-center justify-center p-6 text-sm text-muted">Loading the demo…</div>
);

// Each demo is its own download, fetched when it's first shown.
const DEMOS = {
  "beam-rig": dynamic(() => import("./BeamRig"), { ssr: false, loading: Loading }),
  "beam-solver": dynamic(() => import("./BeamSolver"), { ssr: false, loading: Loading }),
  fuel: dynamic(() => import("./Fuel"), { ssr: false, loading: Loading }),
  meetup: dynamic(() => import("./Meetup"), { ssr: false, loading: Loading }),
  tankers: dynamic(() => import("./Tankers"), { ssr: false, loading: Loading }),
  storm: dynamic(() => import("./Storm"), { ssr: false, loading: Loading }),
  board: dynamic(() => import("./Board"), { ssr: false, loading: Loading }),
};

export default function Demo({ id }: { id: DemoId }) {
  const Component = DEMOS[id];
  return <Component />;
}
