/**
 * Project data: the single place a project is defined.
 *
 * Adding a project = append one object below + drop its image in
 * public/projects/. Nothing else needs touching: `featured` and `order` drive
 * both the homepage selection and the project archive.
 *
 * A field still awaiting copy is an empty string, with a TODO(copy) marker in a
 * trailing comment. Comments do not survive into the production bundle, so the
 * marker can never reach the browser, while scripts/check-copy.mjs still reports
 * the gap by reading this file's text. Empty fields render as nothing at all.
 */

import { repoUrl } from "@/lib/links";

/** Supporting detail below the main story. */
export interface ProjectSection {
  heading: string;
  body: string[];
  images?: string[];
}

/** An interactive demo from src/components/demos, shown on the project page. */
export type DemoId = "beam-rig" | "beam-solver" | "fuel" | "meetup" | "tankers" | "storm" | "board";

export interface ProjectVideo {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** What the clip shows, for people who can't see it. */
  label: string;
  caption?: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface Project {
  /** Stable identifier, used for React keys, anchors and the detail route. */
  slug: string;
  title: string;
  /** Eyebrow above the title. */
  category: string;
  /** Display as-is; never parsed. */
  date: string;

  // The four beats. Separate paragraphs with a blank line.
  /** What the thing does for someone. No jargon. */
  hook: string;
  /** The actual obstacle, not the topic. */
  problem: string;
  /** The decision made, and what was rejected. */
  approach: string;
  /** A number, a state, or an honest limitation. */
  outcome: string;

  tags: string[];
  image: string;
  imageAlt: string;
  /** Optional larger image for the detail route. */
  heroImage?: { src: string; width: number; height: number };

  links: {
    demo?: string;
    website?: string;
    repo?: string;
  };

  /** true = shown on the homepage. */
  featured: boolean;
  /** Explicit sort, lowest first. Applies to both lists. */
  order: number;

  /** Short label on the card and page, such as "Live" or "In progress". */
  status?: { label: string; tone: "live" | "progress" | "result" };
  /** Quick facts beside the story on the project page. */
  facts?: { label: string; value: string }[];
  /** Clip that leads the project page and plays on card hover. */
  video?: ProjectVideo;
  demo?: DemoId;
  gallery?: GalleryImage[];
  /** Further clips, shown with the gallery. */
  clips?: ProjectVideo[];

  /** Optional supporting detail for the project page, below the beats. */
  sections?: ProjectSection[];
}

const projects: Project[] = [
  {
    slug: "packsync",
    title: "Packsync",
    category: "Startup · Full-stack software",
    date: "September 2026 – present",
    hook: "Software that gets UK drinks importers and producers ready for the Deposit Return Scheme, one product at a time.",
    problem:
      "From October 2027, the UK’s Deposit Return Scheme (DRS) puts a refundable deposit on drinks sold in cans and PET bottles. Products in the scheme have to be registered by 9 July 2027, and many need a new barcode and label first.\n\nIf you import a drink, that job is yours, not the brand’s. The details you need, such as the empty weight of a bottle, are usually with a supplier in another country.",
    approach:
      "I’m the sole founder, and I built Packsync end to end with Next.js, TypeScript and Supabase. You upload a product list. A rules engine marks each product as full DRS, low-volume or outside the scheme, and shows the rule behind the answer. Packsync then collects the missing container data from suppliers, reminds them by email, and tracks each product until it’s ready to register.\n\nMy first version was a subscription covering two packaging schemes. After researching the rules, the competitors and how other countries run deposit schemes, I narrowed it to one job: getting each product ready for DRS.",
    outcome:
      "Packsync is live, and checking a product list is free. The home page has a demo you can click through and a one-product checker that uses the same rules as the app. I pitched it at Founders Demo Night in Edinburgh in late 2026.",
    tags: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Rules engine"],
    image: "/projects/packsync.jpg",
    imageAlt: "Packsync’s product list for a demo company, showing which drinks are full DRS, low-volume or outside the scheme, and why.",
    links: { website: "https://www.packsync.co.uk/" },
    featured: true,
    order: 1,
    status: { label: "Live", tone: "live" },
    facts: [
      { label: "Role", value: "Founder and software engineer" },
      { label: "Company", value: "Packsync Ltd, Edinburgh" },
      { label: "For", value: "UK drinks importers and producers" },
    ],
    video: {
      src: "/video/packsync.mp4",
      poster: "/projects/packsync.jpg",
      width: 1280,
      height: 680,
      label: "Packsync’s home page demo moving through the product list, barcodes, supplier answers, readiness and export.",
      caption: "The demo on Packsync’s home page. The company and products in it are made up.",
    },
    sections: [
      {
        heading: "What it does",
        body: [
          "Reads a product spreadsheet in any layout and matches the columns.",
          "Sorts every product into full DRS, low-volume or outside the scheme, with the reason.",
          "Sends each supplier one request. They answer on a simple page without an account, and nothing is saved until you accept it.",
          "Checks barcodes, including the check digit, and tracks which products still need a new one.",
          "Warns you when a low-volume product is on course to pass 5,000 sales a year.",
          "Compares the cost of relabelling with a product’s margin, so you can decide whether to keep it.",
          "Exports registration data as CSV or Excel. You register with the scheme yourself.",
        ],
      },
    ],
  },
  {
    slug: "backed",
    title: "BACKED",
    category: "Hackathon · Applied AI",
    date: "July 2026",
    hook: "A prediction market on whether you’ll actually do your coursework. Second out of 20 teams at Build with Gemma.",
    problem:
      "The brief was a study companion that helps people follow through on work they put off. We wanted ours to notice a stalled session while there was still time to finish it.",
    approach:
      "You commit to a study session and Gemma 4 sets the odds from your record of finishing or dodging similar ones. Friends trade Yes or No. If you go idle, your price drops and the app nudges you with the smallest thing you could do next. At the end you photograph your work, and Gemma judges whether it happened.\n\nI worked on the Python backend that runs the model calls and the market. The payouts are plain code, so the model never touches the arithmetic.",
    outcome:
      "We built it in one day and came second out of 20 teams. The other traders are simulated. The hosted version plays a scripted session, so you can try it without the model running.",
    tags: ["Python", "Gemma 4", "Gemini API", "JavaScript", "Multimodal AI"],
    image: "/projects/backed.jpg",
    imageAlt: "BACKED’s market page: a thermodynamics study commitment with its price falling, and Yes and No buttons to trade on it.",
    links: {
      demo: "https://adamazeb.github.io/backed-google-hackathon/",
      repo: repoUrl("backed-google-hackathon", "AdamAzeb"),
    },
    featured: true,
    order: 2,
    status: { label: "2nd of 20", tone: "result" },
    facts: [
      { label: "Event", value: "Build with Gemma, GDGoC Aberdeen" },
      { label: "Result", value: "2nd of 20 teams" },
      { label: "Team", value: "With Adam Azeb and Abdulwahid Yaich" },
    ],
    video: {
      src: "/video/backed.mp4",
      poster: "/projects/backed.jpg",
      width: 1280,
      height: 760,
      label: "BACKED’s scripted demo: the app refuses a bet, opens a market, the price falls as the session stalls, and a margin call brings it back up.",
      caption: "The scripted demo, recorded from the app.",
    },
    sections: [
      {
        heading: "How it works",
        body: [
          "Gemma 4 has three separate jobs: pricing a commitment, writing the nudge, and judging the photo at the end.",
          "If a commitment looks doomed, the app refuses it and offers a smaller one.",
          "The server uses only Python’s standard library. Answers are cached by a hash of the input, and requests back off when the API is busy.",
          "Every step has a fallback, so the demo keeps going if a model call fails.",
        ],
      },
    ],
  },
  {
    slug: "beam-deflection-rig",
    title: "Beam Deflection Rig",
    category: "Instrumentation & testing",
    date: "Spring 2025",
    hook: "Bends a brass beam with a servo, reads the force from a load cell, and works out how stiff the metal is.",
    problem:
      "Stiffness (Young’s modulus) comes out of a one-line beam equation, but you have to measure every term in it. This 240 mm beam only moves between 1.5 and 9.4 mm, so small errors matter.",
    approach:
      "I automated the loading so that it was the same every time. An Arduino Uno steps a servo through five positions, and a load cell reads the force at each one. I calibrated the cell with a 199 g mass and ran the whole sequence five times. I still read the deflection by eye, from a steel ruler.",
    outcome:
      "I measured 144 GPa. Published values for brass run from 102 to 125 GPa.\n\nThe force readings repeated to within 3.9% at full load, and every point came out high, so this wasn’t random noise. The likeliest cause is length. If 11 to 26 mm of the beam was really held inside the clamp, the answer lands in the published range. I haven’t re-measured it to confirm, but you can try the correction in the demo.",
    tags: ["Arduino", "C++", "Load cells", "Instrumentation", "Data analysis"],
    image: "/projects/beam-rig-card.jpg",
    imageAlt: "The test rig from above, with the brass beam, load cell, amplifier, breadboard and Arduino labelled.",
    links: { repo: repoUrl("Bending-Beam-Max") },
    featured: true,
    order: 4,
    status: { label: "Try the demo", tone: "live" },
    facts: [
      { label: "Measured", value: "144 GPa" },
      { label: "Published", value: "102 to 125 GPa" },
      { label: "Hardware", value: "Arduino Uno, DSS-M15S servo, HX711 load cell amplifier" },
    ],
    demo: "beam-rig",
    gallery: [
      {
        src: "/projects/beam-deflection.jpg",
        alt: "The rig from above, with the servo, brass beam, load cell, breadboard, amplifier, Arduino and calibration weight labelled.",
        caption: "The rig, with the 199 g calibration weight beside it.",
        width: 808,
        height: 1074,
      },
    ],
    sections: [
      {
        heading: "Method",
        body: [
          "The beam is brass, 240 × 20 × 2 mm, clamped at one end on an aluminium extrusion frame.",
          "Five runs through five positions, started from the serial monitor.",
          "Young’s modulus at each point from E = FL³ / 3yI, with I = bh³ / 12 = 1.3333 × 10⁻¹¹ m⁴.",
          "The load cell’s calibration factor came out at 405.8.",
        ],
      },
      {
        heading: "Reading the error",
        body: [
          "The five load points gave 150.6, 135.6, 142.8, 144.8 and 144.2 GPa.",
          "Random errors would scatter around the true value. These all sit above it, which points to something constant in the setup.",
          "Stiffness depends on length cubed, so a small error in the free length shifts every point by the same proportion.",
        ],
      },
    ],
  },
  {
    slug: "hwu-arab-society",
    title: "HWU Arab Society Website",
    category: "Website · Client project",
    date: "November 2026 – ongoing",
    hook: "A website for Heriot-Watt’s Arab Society, with events, memberships paid by bank transfer, and a digital membership card.",
    problem:
      "The society wants to sell memberships without paying card fees. That means money arrives by bank transfer, and someone has to work out who sent it. The committee also needs to run the site without a developer.",
    approach:
      "Each member gets a short reference to put on their transfer. A committee member uploads the bank’s CSV export, and the site matches payments to people. It ignores stray spaces and capital letters, and flags wrong amounts for someone to check.\n\nOnce a payment is confirmed, the member gets a card with a QR code that can be checked at events. The code is needed to see a name, so nobody can list the members by guessing numbers.",
    outcome:
      "It’s still being built and hasn’t launched. The public pages, admin area and memberships work. Event tickets and Apple Wallet passes are next.",
    tags: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Playwright"],
    image: "/projects/arabsoc.jpg",
    imageAlt: "The Arab Society home page, cream with a green patterned arch, with a phone in front showing a sample membership card and QR code.",
    links: {},
    featured: true,
    order: 5,
    status: { label: "In progress", tone: "progress" },
    facts: [
      { label: "Status", value: "In progress, not launched" },
      { label: "Client", value: "Heriot-Watt University Arab Society" },
      { label: "Next", value: "Event tickets and Apple Wallet" },
    ],
    video: {
      src: "/video/arabsoc.mp4",
      poster: "/projects/arabsoc/home-desktop.jpg",
      width: 1280,
      height: 800,
      label: "The society’s site: the home page, the events list, the month calendar and one event page.",
      caption: "The public pages, recorded from the build in progress.",
    },
    clips: [
      {
        src: "/video/arabsoc-membership.mp4",
        poster: "/video/arabsoc-membership.jpg",
        width: 600,
        height: 1298,
        label: "Joining on a phone: signing in, paying by bank transfer with a reference, then the finished membership card.",
        caption: "Joining on a phone, with sample data. The clip skips the step where an admin confirms the payment.",
      },
    ],
    gallery: [
      {
        src: "/projects/arabsoc/member-card-phone.jpg",
        alt: "A digital membership card on a phone, with a sample name, member number, expiry date and QR code.",
        caption: "The membership card, with sample data.",
        width: 780,
        height: 1688,
      },
      {
        src: "/projects/arabsoc/verify-phone.jpg",
        alt: "The membership check page on a phone, showing a valid sample member.",
        caption: "What someone sees when they scan the card, with sample data.",
        width: 780,
        height: 1688,
      },
      {
        src: "/projects/arabsoc/admin-csv-import-desktop.jpg",
        alt: "The admin page for importing a bank CSV, with two payments matched and one flagged because the amount is wrong.",
        caption: "Matching a bank export: two payments matched, one flagged. Sample data.",
        width: 1800,
        height: 1674,
      },
    ],
    sections: [
      {
        heading: "What works so far",
        body: [
          "Events as a list or month calendar, a calendar feed to subscribe to, and add-to-calendar files.",
          "Joining, paying by reference, recording cash, and requests that expire if they aren’t paid.",
          "An admin area for events, members, settings and an audit log, with sign-in by emailed link.",
          "Row-level security on every database table, with tests that check the access rules.",
        ],
      },
    ],
  },
  {
    slug: "fueltracker",
    title: "FuelTracker",
    category: "iOS app · Swift",
    date: "April 2026",
    hook: "Works out whether the cheaper petrol station is worth the drive, to the penny.",
    problem:
      "An Esso fuel card takes 10p a litre off, so the cheapest sign isn’t always the cheapest fill-up. A station two miles further away also costs fuel to reach.",
    approach:
      "FuelTracker pulls live prices from the UK government’s Fuel Finder service and applies the card discount. It then charges each station for the extra fuel you’d burn getting there and back.\n\nThe app is SwiftUI, with a map, a ranked list and one tab that just tells you where to go. The calculation sits on its own with no network or storage, so it’s easy to test.",
    outcome:
      "It searches a 10-mile radius and is set up for my 2006 Honda Civic and its 50-litre tank. You build it from source with your own API key. The demo here uses the same formula, with stations and prices you can move around.",
    tags: ["Swift", "SwiftUI", "MapKit", "Core Data", "REST APIs"],
    image: "/projects/fueltracker.jpg",
    imageAlt: "FuelTracker’s calculation on a map of an invented town. Four petrol stations carry price pins, and a ring marks how far the best one is worth driving.",
    links: { repo: repoUrl("FuelTracker") },
    featured: true,
    order: 6,
    status: { label: "Try the demo", tone: "live" },
    facts: [
      { label: "Platform", value: "iOS 16 and later" },
      { label: "Data", value: "UK government Fuel Finder API" },
      { label: "Test car", value: "2006 Honda Civic" },
    ],
    demo: "fuel",
    sections: [
      {
        heading: "Under the bonnet",
        body: [
          "Station details are cached for 24 hours and prices for 15 minutes, with only the changes fetched after the first load.",
          "Requests run in parallel batches of six.",
          "API credentials live in the iOS Keychain, never in the code.",
          "You can type in a price yourself. It’s timestamped, and the app shows when it’s getting old.",
        ],
      },
    ],
  },
  {
    slug: "crude-flow",
    title: "Crude Flow",
    category: "Live data · Web app",
    date: "March 2026",
    hook: "A live map of the world’s oil tankers, with the chokepoints, conflict zones and news that move the price.",
    problem:
      "Ships broadcast their position and their identity in separate messages. By the time you learn that a ship is a car ferry, it’s already on your tanker map. The full feed is also far more than a browser can redraw.",
    approach:
      "I kept the sorting on the server. It remembers every ship it has identified, adds the details to each position as it passes through, and tells the browser to remove anything that turns out not to be a tanker.\n\nThe browser collects updates and redraws every five seconds instead of on every message. API keys never leave the server.",
    outcome:
      "It combines five live sources: ship positions, map tiles, conflict events, oil prices and news. It isn’t hosted, because the ship feed needs a connection that stays open longer than a serverless function allows. The demo replays the same idea with simulated ships.",
    tags: ["Next.js", "TypeScript", "Mapbox GL JS", "WebSockets", "Server-Sent Events"],
    image: "/projects/crude-flow.jpg",
    imageAlt:
      "Crude Flow’s dark dashboard: a world map with clusters of tankers and conflict zones, oil prices along the top, news on the right and chokepoints along the bottom.",
    heroImage: { src: "/projects/crude-flow.jpg", width: 2000, height: 1126 },
    links: { repo: repoUrl("crude-flow") },
    featured: true,
    order: 7,
    status: { label: "Try the demo", tone: "live" },
    facts: [
      { label: "Sources", value: "aisstream.io, Mapbox, ACLED, oil prices, news" },
      { label: "Redraw", value: "Every 5 seconds" },
      { label: "Memory", value: "Capped at 10,000 ships" },
    ],
    demo: "tankers",
    sections: [
      {
        heading: "Under the bonnet",
        body: [
          "A Next.js route opens a WebSocket to the ship feed and passes it to the browser as Server-Sent Events.",
          "Ships are classed by type, size and name, from product tankers to VLCCs and LNG carriers.",
          "Markers cluster when you zoom out, so thousands of ships stay readable.",
          "Refresh times are set by the free API limits: prices every five minutes, news every ten, conflicts every hour.",
        ],
      },
    ],
  },
  {
    slug: "beam-solver",
    title: "Beam Solver",
    category: "Simulation · C++",
    date: "2025",
    hook: "A finite element solver for beams, written in C++. It finds shear, bending and deflection in one matrix solve.",
    problem:
      "Balancing forces isn’t enough to solve a beam with more supports than it needs. You also have to work out how it bends, and doing that by hand gets slow as soon as a load moves.",
    approach:
      "The solver splits the beam into short elements, builds one stiffness matrix, applies the supports, and finds the movement of every point with Gaussian elimination. Shear and bending moment follow from that.",
    outcome:
      "Results came within 0.2% of the textbook Euler–Bernoulli formulas and of Abaqus, and each solve took under 5 ms. The demo on this page is a TypeScript version of the same method. Move the load and it solves again.",
    tags: ["C++", "Finite element analysis", "Structural mechanics", "Abaqus"],
    image: "/projects/beam-solver.jpg",
    imageAlt: "The beam solver demo showing a loaded beam with its shear force, bending moment and deflection diagrams.",
    links: {},
    featured: false,
    order: 8,
    status: { label: "Try the demo", tone: "live" },
    facts: [
      { label: "Checked against", value: "Euler–Bernoulli theory and Abaqus" },
      { label: "Difference", value: "Under 0.2%" },
      { label: "Solve time", value: "Under 5 ms" },
    ],
    demo: "beam-solver",
  },
  {
    slug: "missile-trajectory-tracker",
    title: "Missile Trajectory Tracker",
    category: "Simulation & Control",
    date: "February 2026",
    hook: "A ground-to-air intercept simulation: a proportional-navigation missile chases an aircraft that fights back, plotted in a 3-D space you can orbit.",
    problem:
      "Pointing a missile at where an aircraft currently is doesn't intercept it. By the time you arrive the target has moved, and against anything manoeuvring a pure-pursuit missile ends up in a tail chase it can't win. Interception means steering toward where the target is going to be — using only what a seeker can actually measure, which is the bearing to the target and the rate at which that bearing is changing.",
    approach:
      "Implemented proportional navigation, the guidance law real interceptors use: acceleration command = N × closing velocity × line-of-sight rate, with a navigation constant of 4. The insight it encodes is that if the bearing to your target isn't rotating, you're already on a collision course — so the missile steers to drive the line-of-sight rate to zero, which produces lead pursuit instead of a tail chase. The missile flies against real dynamics rather than in a vacuum: thrust along its own velocity vector, gravity, quadratic drag, a turn-rate limit and a hard speed cap, so the guidance has to cope with a vehicle that doesn't do exactly what it's told. The 3-D view is hand-rolled rather than imported — spherical camera position, forward/right/up basis vectors, perspective divide — which kept the whole simulation to a single dependency.",
    outcome:
      "Built in one night; first commit at midnight, last at 01:29. The final commit is the one worth pointing at: once interception worked reliably, the target got a threat model. The aircraft computes a continuous 0-to-1 threat level from missile range and scales its whole response against it — turn rate from 1.2 to 3.0 rad/s, pitch authority from 15° to 50°, a speed boost, shorter intervals between manoeuvres, and hard break-turns perpendicular to the threat bearing. Making the problem harder once the easy version worked turned out to be more interesting than tuning the guidance further. Around 990 lines of Python, one dependency.",
    tags: ["Python", "Pygame", "Proportional Navigation", "Guidance & Control", "Flight Dynamics", "3D Rendering", "Physics Simulation"],
    image: "/projects/missile-trajectory.jpg",
    imageAlt:
      "Ground-to-air intercept simulation: several coloured missile trails curving through a 3-D graph space with labelled range, lateral and altitude axes, converging on amber intercept bursts around a red aircraft icon, beside a telemetry panel listing fleet status, hits and camera angles.",
    links: { repo: repoUrl("missile-trajectory-tracker") },
    featured: true,
    order: 3,
    sections: [
      {
        heading: "Guidance",
        body: [
          "Proportional navigation: acceleration command = N × closing velocity × line-of-sight rate.",
          "Navigation constant of 4, inside the 3–5 band operational interceptors use.",
          "Closing velocity taken as −(v_rel · LOS) and floored at 50 m/s.",
          "Line-of-sight rate from a finite difference of the LOS unit vector between frames.",
        ],
      },
      {
        heading: "Missile Model",
        body: [
          "80 m/s² thrust along its own velocity vector, with a 900 m/s speed cap.",
          "2.5 rad/s turn-rate limit and quadratic drag, so the guidance drives a vehicle that does not do exactly what it is told.",
          "Terminates on a 60 m hit radius, ground impact, leaving the world volume, or a 60 s timeout.",
        ],
      },
      {
        heading: "Target Model",
        body: [
          "250 m/s cruise inside a 300–4500 m altitude band.",
          "A continuous 0-to-1 threat level computed from missile range.",
          "Evasion scales against that threat: turn rate 1.2 to 3.0 rad/s, pitch authority 15° to 50°, a speed boost, and shorter intervals between manoeuvres.",
          "Hard break-turns perpendicular to the threat bearing.",
        ],
      },
      {
        heading: "Rendering",
        body: [
          "Custom perspective projection — spherical camera position, forward/right/up basis vectors, perspective divide — with orbit and zoom over an 8000 × 4000 × 5000 m world.",
          "Written inside pygame rather than pulling in a 3-D engine. pygame>=2.5.0 is the entire dependency list.",
        ],
      },
    ],
  },
  {
    slug: "friendly",
    title: "Friendly",
    category: "Hackathon · Web app",
    date: "February – March 2026",
    hook: "Works out when a group of friends is actually free, then helps them find each other on campus. Fifth of 30 teams at RGU Hack.",
    problem:
      "Ask a group chat when everyone’s free and you get twenty messages and no answer. Everyone’s timetable is in their own head, and the plan scrolls out of sight.",
    approach:
      "Everyone marks when they’re free. The app walks through each day once, finds every stretch where people overlap, and ranks them by people × minutes.\n\nThere were four of us, each with our own area and branch and one shared file of types. Firestore keeps chat, sessions and the map in sync, so we didn’t need to run a server.",
    outcome:
      "The prototype covers the whole loop: join a group with a code, chat, set your free time, get suggested slots and see who’s on campus. It placed fifth out of 30 teams.",
    tags: ["Next.js", "TypeScript", "Firebase", "Firestore", "Leaflet"],
    image: "/projects/friendly.jpg",
    imageAlt: "Friendly’s landing page, with the headline “Your campus. Always in sync.” over a photo of graduates.",
    heroImage: { src: "/projects/friendly.jpg", width: 2000, height: 1038 },
    links: { repo: repoUrl("friendly", "AdamAzeb") },
    featured: false,
    order: 9,
    status: { label: "5th of 30", tone: "result" },
    facts: [
      { label: "Event", value: "RGU Hack 2026, Aberdeen" },
      { label: "Result", value: "5th of 30 teams" },
      { label: "Team", value: "Four developers" },
    ],
    demo: "meetup",
    sections: [
      {
        heading: "What’s in it",
        body: [
          "Sign-in without an email address, and groups you join with a six-character code.",
          "Group chat, direct messages and friend requests that update live.",
          "Study sessions people can propose and reply to.",
          "A campus map where you choose whether to share your location.",
        ],
      },
    ],
  },
  {
    slug: "3d-printer",
    title: "3D Printer Rebuild",
    category: "Design & fabrication",
    date: "Ongoing",
    hook: "An Ender 3 V2 rebuilt one system at a time: automatic bed levelling, firmware I compiled myself, a new extruder, and a camera to watch it from anywhere.",
    problem:
      "A stock Ender 3 has three bad habits. The first layer is uneven, the extruder lets go halfway through long prints, and nothing tells you when a print has failed. Fixing one usually shows you the next.",
    approach:
      "I took it one system at a time. A BLTouch probe measures the bed, but the stock firmware didn’t know it was there, so I configured and compiled Marlin from source. Then I replaced the extruder and designed a housing for it with better cooling, printed on the same machine. A Raspberry Pi running OctoPrint lets me start, watch and stop a print from any device.",
    outcome:
      "I started at 15 and it’s still running. The first layer is repeatable, extrusion holds up over long prints and different materials, and I can stop a failed print before it wastes a spool.",
    tags: ["CAD", "3D printing", "Marlin firmware", "Raspberry Pi", "Calibration"],
    image: "/projects/3d-printing.jpg",
    imageAlt:
      "The modified Ender 3 V2 on a workbench, with red printed parts, an LED bar across the top, a touchscreen, and a sign reading “Do not touch the 3D printer”.",
    heroImage: { src: "/projects/3d-printing.jpg", width: 2000, height: 1852 },
    links: {},
    featured: false,
    order: 10,
    facts: [
      { label: "Machine", value: "Creality Ender 3 V2" },
      { label: "Firmware", value: "Marlin, compiled from source" },
      { label: "Monitoring", value: "Raspberry Pi 3B+, OctoPrint, camera" },
    ],
    sections: [
      {
        heading: "Automatic bed levelling",
        body: [
          "Levelling by hand can fix a tilted bed but not an uneven one. The BLTouch probe measures the surface before a print, and the printer adjusts its height as it moves.",
          "I mounted and wired the probe, set its offsets and generated the bed mesh.",
        ],
        images: ["/projects/3dprinter/bltouch-1.jpg"],
      },
      {
        heading: "Custom firmware",
        body: [
          "Once the hardware changed, the stock firmware described a machine that no longer existed.",
          "I edited Marlin’s configuration for the probe and the new motion settings, compiled it, flashed it to the board, and checked it over several prints.",
        ],
        images: ["/projects/3dprinter/firmware-1.jpg"],
      },
      {
        heading: "New extruder",
        body: [
          "The stock extruder is the part most likely to fail partway through a long print.",
          "I fitted upgraded parts, set the tension and alignment, and tested it on several materials and print lengths.",
        ],
        images: ["/projects/3dprinter/extruder-upgrade-1.jpg", "/projects/3dprinter/extruder-upgrade-2.jpg"],
      },
      {
        heading: "A housing it printed for itself",
        body: [
          "I designed a new extruder housing with stronger fans for the hotend and the print, and printed it on the machine it was for.",
          "Layers came out more consistent and extrusion more reliable.",
        ],
        images: ["/projects/3dprinter/extruder-1.jpg"],
      },
      {
        heading: "Watching from anywhere",
        body: [
          "A Raspberry Pi 3B+ runs OctoPrint and controls the printer over USB, with a camera on the print.",
          "I can start, check and stop prints from any device.",
        ],
        images: ["/projects/3dprinter/pi-1.jpg", "/projects/3dprinter/pi-2.jpg"],
      },
    ],
  },
  {
    slug: "honda-civic-projects",
    title: "Honda Civic Repairs",
    category: "Automotive & electrical",
    date: "December 2025 – March 2026",
    hook: "A 2006 Civic that wouldn’t always start, traced to the fuel pump by ruling out everything else. Then a new stereo, wired from the battery.",
    problem:
      "A car that only sometimes starts gives you one symptom and a long list of suspects: battery, ignition, relays, fuel. Swapping parts until it works is expensive and teaches you nothing.",
    approach:
      "I tested the battery, ignition and relays in turn and ruled each one out. That left fuel delivery, so I took out the pump assembly and replaced it.\n\nFor the stereo, I mapped the factory wiring before connecting anything. The amplifier has its own fused cable from the battery, and I chose the ground point to keep engine noise out of the speakers.",
    outcome:
      "The car starts reliably, and the stereo runs without interference. Cleaning carbon out of the throttle body also sharpened the throttle response.",
    tags: ["Fault diagnosis", "Automotive electrics", "Mechanical repair"],
    image: "/projects/honda-civic.jpg",
    imageAlt:
      "The Civic’s open engine bay, showing the intake manifold, wiring and hoses, and new red and black battery leads.",
    heroImage: { src: "/projects/honda/hero.jpg", width: 2000, height: 1435 },
    links: {},
    featured: false,
    order: 11,
    facts: [
      { label: "Car", value: "2006 Honda Civic" },
      { label: "Fault", value: "Intermittent no-start" },
      { label: "Cause", value: "Fuel pump" },
    ],
    sections: [
      {
        heading: "Fuel pump",
        body: [
          "The car was unreliable to start and ran inconsistently. With the battery, ignition and relays ruled out, fuel delivery was what remained.",
          "I got to the pump, removed the assembly and fitted a replacement.",
        ],
        images: ["/projects/honda/fuel-pump-1.jpg", "/projects/honda/fuel-pump-2.jpg"],
      },
      {
        heading: "Head unit",
        body: [
          "I took out the dashboard trim and factory unit without breaking the clips, matched the factory wiring to the new unit, then fitted it.",
        ],
        images: ["/projects/honda/head-unit-1.jpg", "/projects/honda/head-unit-2.jpg"],
      },
      {
        heading: "Amplifier and subwoofer",
        body: [
          "The amplifier has a dedicated, fused power cable from the battery and a solid ground point.",
          "I set the gain to avoid clipping rather than for volume.",
        ],
        images: ["/projects/honda/subwoofer-1.jpg"],
      },
      {
        heading: "Throttle body",
        body: ["Carbon was restricting the airflow. I removed the intake, cleaned the throttle body and put it back together."],
        images: ["/projects/honda/throttle-body-1.jpg"],
      },
    ],
  },
  {
    slug: "storm-formation-analysis",
    title: "StormWatch",
    category: "Python · Weather data",
    date: "July 2025",
    hook: "A Mac menu bar app that watches the weather near the Polish–Belarusian border and warns when a storm looks likely.",
    problem:
      "The signs of a storm come from several feeds: wind, pressure, conditions and lightning. I wanted one small warning that checks them all.",
    approach:
      "Every ten minutes, a Python app fetches current conditions from OpenWeather and recent lightning strikes within 50 km from Weatherbit. It warns on strong wind, low pressure, thunder or a nearby strike.\n\nI also collected a month of hourly readings and trained a first random forest on them, to see whether a model could do better than fixed rules.",
    outcome:
      "The app works as a live warning. The model doesn’t work yet, and the data shows why: only 4 of the 720 hours had heavy rain, which isn’t enough to learn from.\n\nThe fixed limits have a problem too. Pressure never fell below 1000 hPa that month and wind never reached 15 m/s, so neither would have warned about those four hours. The demo has the real data, so you can look for better limits.",
    tags: ["Python", "scikit-learn", "pandas", "Weather APIs"],
    image: "/projects/stormwatch.jpg",
    imageAlt: "A month of hourly air pressure near the Polish–Belarusian border, with the four hours of heavy rain marked.",
    links: { repo: repoUrl("stormwatch-ai") },
    featured: false,
    order: 12,
    facts: [
      { label: "Data", value: "720 hours, June to July 2025" },
      { label: "Heavy rain", value: "4 hours" },
      { label: "Checks", value: "Every 10 minutes" },
    ],
    demo: "storm",
  },
  {
    slug: "portfolio-website",
    title: "This Website",
    category: "Website · Design",
    date: "February 2026 – ongoing",
    hook: "The site you’re on: a split-flap departures board, and a bench of project demos that run in your browser.",
    problem:
      "The last version was quick to scan but didn’t show the work. You could read about a test rig, but you couldn’t try it.",
    approach:
      "I kept the split-flap board, the graph paper and the breadboards, then moved the working parts of several projects into the page. The fuel map, the meet-up finder and the beam solver all run live.\n\nThe site is Next.js, TypeScript and Tailwind CSS. Each demo only loads when it’s needed.",
    outcome:
      "The demos have automated tests that check them against textbook beam formulas and the original projects. The board is CSS and a little JavaScript, and it stays still if you’ve asked your device to reduce motion. Type something and see.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "SVG", "Vercel"],
    image: "/projects/portfolio-website.jpg",
    imageAlt: "The home page of this website, with a split-flap departures board listing projects.",
    links: { repo: repoUrl("Portfolio-Website") },
    featured: false,
    order: 13,
    status: { label: "You’re here", tone: "live" },
    facts: [
      { label: "Built with", value: "Next.js, TypeScript, Tailwind CSS" },
      { label: "Hosted on", value: "Vercel" },
    ],
    demo: "board",
  },
];

const byOrder = (a: Project, b: Project) => a.order - b.order;

/** Every project, lowest `order` first. */
export const allProjects: Project[] = [...projects].sort(byOrder);

/** The homepage selection. Driven by `featured`, never a hardcoded slug list. */
export const selectedProjects: Project[] = allProjects.filter((p) => p.featured);
