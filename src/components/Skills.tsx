import Link from "next/link";

const RAILS = [
  { className: "top-0", id: "top" },
  { className: "bottom-0", id: "bottom" },
];

const groups = [
  {
    title: "Simulation and analysis",
    tools: ["Abaqus", "ANSYS Fluent", "MATLAB", "Finite elements"],
    used: [{ slug: "beam-solver", label: "Beam Solver" }],
  },
  {
    title: "Software",
    tools: ["Python", "TypeScript", "C++", "SQL", "Swift", "React", "Next.js", "Supabase"],
    used: [
      { slug: "packsync", label: "Packsync" },
      { slug: "fueltracker", label: "FuelTracker" },
      { slug: "crude-flow", label: "Crude Flow" },
    ],
  },
  {
    title: "Electronics and testing",
    tools: ["Arduino", "Load cells", "Servos", "Calibration"],
    used: [{ slug: "beam-deflection-rig", label: "Beam Deflection Rig" }],
  },
  {
    title: "Design and making",
    tools: ["Autodesk Inventor", "3D printing", "Soldering", "Car repairs"],
    used: [
      { slug: "3d-printer", label: "3D Printer Rebuild" },
      { slug: "honda-civic-projects", label: "Honda Civic" },
    ],
  },
];

export default function Skills() {
  return (
    <section id="skills" className="border-t border-border px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="portfolio-heading">Skills, and where I’ve used them</h2>
        <div className="breadboard-card mt-8 px-5 py-10 sm:px-8 sm:py-12">
          <div aria-hidden="true" className="through-holes" />
          {RAILS.map(({ id, className }) => (
            <div key={id} aria-hidden="true" className={`power-rail-strip ${className}`}>
              <span className="power-rail-line power-rail-line--red" data-label="+" />
              <span className="power-rail-line power-rail-line--blue" data-label="−" />
            </div>
          ))}
          <ul className="card-inner grid gap-x-10 gap-y-9 md:grid-cols-2">
            {groups.map(({ title, tools, used }) => (
              <li key={title}>
                <h3 className="inline-block bg-[#f8f8f6] pr-2 text-lg font-semibold tracking-tight">{title}</h3>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2.5 pl-1.5">
                  {tools.map((tool) => (
                    <li key={tool} className="component-tag component-tag-large">
                      {tool}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 inline-block bg-[#f8f8f6] pr-2 text-sm leading-relaxed text-muted">
                  Used in{" "}
                  {used.map(({ slug, label }, i) => (
                    <span key={slug}>
                      {i > 0 && ", "}
                      <Link href={`/projects/${slug}`} className="font-semibold text-accent underline-offset-4 hover:underline">
                        {label}
                      </Link>
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
