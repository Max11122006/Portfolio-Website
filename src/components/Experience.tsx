import Link from "next/link";
import FlapText from "./board/FlapText";

const timeline = [
  {
    date: "September 2026 – present",
    title: "Packsync Ltd",
    role: "Founder and software engineer",
    text: "I founded Packsync to help UK drinks importers and producers get their products ready for the Deposit Return Scheme, which starts in October 2027. I built all of it: the rules engine, the supplier forms, the sales tracking and the site.",
    link: { href: "/projects/packsync", label: "How Packsync works" },
  },
  {
    date: "February 2025 – January 2026",
    title: "Private rental properties, Edinburgh",
    role: "Assistant property manager, self-employed",
    text: "I looked after eight rental units: check-ins and check-outs, maintenance budgets, and agreeing repairs with contractors so homes weren’t empty for long.",
  },
  {
    date: "September 2024 – May 2028",
    title: "Heriot-Watt University",
    role: "MEng (Hons) Aerospace Engineering",
    text: "I averaged 89% in first year and won the Deputy Principal’s Award for it. I spent the first semester of second year at the Putrajaya campus in Malaysia, working in teams across both campuses.",
  },
  {
    date: "April 2023 – August 2024",
    title: "Freelance",
    role: "3D product mockups",
  },
  {
    date: "February 2022",
    title: "Kainos",
    role: "Work experience",
  },
];

const results = [
  { slug: "packsync", event: "Founders Demo Night", detail: "Pitched Packsync in Edinburgh, late 2026", flaps: "Pitched" },
  { slug: "backed", event: "Build with Gemma", detail: "BACKED, July 2026", flaps: "2nd of 20" },
  { slug: "friendly", event: "RGU Hack", detail: "Friendly, February to March 2026", flaps: "5th of 30" },
];

export default function Experience() {
  return (
    <section id="experience" className="px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="portfolio-heading">Experience and education</h2>
        <div className="mt-8 grid gap-12 sm:mt-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div className="relative">
            <span aria-hidden="true" className="absolute bottom-2 left-[7px] top-2 w-0.5 bg-border" />
            <span aria-hidden="true" className="trace-fill absolute bottom-2 left-[7px] top-2 w-0.5 bg-copper" />
            <ol className="space-y-9">
              {timeline.map(({ date, title, role, text, link }) => (
                <li key={title} className="relative pl-9 sm:pl-11">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 size-4 rounded-full border-[3px] border-copper bg-background"
                  />
                  <p className="text-sm text-muted">{date}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">{title}</h3>
                  <p className="font-medium">{role}</p>
                  {text && <p className="mt-2 max-w-xl text-pretty leading-relaxed text-muted">{text}</p>}
                  {link && (
                    <Link href={link.href} className="portfolio-link mt-2.5">
                      {link.label} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </div>
          <div className="self-start lg:sticky lg:top-24">
            <h3 className="text-xl font-semibold tracking-tight">Hackathons and pitches</h3>
            <ul className="board mt-4 divide-y divide-white/12 px-4 sm:px-5">
              {results.map(({ slug, event, detail, flaps }) => (
                <li key={slug} className="py-4">
                  <Link href={`/projects/${slug}`} className="board-link -mx-2 block px-2 py-1.5">
                    <span className="sr-only">{flaps}. </span>
                    <FlapText text={flaps} length={9} tone="amber" max="26px" inset="50px" />
                    <span className="mt-2 block font-semibold">{event}</span>
                    <span className="block text-sm text-[#b5b0a6]">{detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
