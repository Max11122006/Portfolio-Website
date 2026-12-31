import Image from "next/image";

const photos = [
  {
    src: "/about/IMG_5657.jpg",
    alt: "Max leaning on a railing in Singapore, with Marina Bay Sands across the water behind.",
    caption: "Singapore, November 2025",
    position: "object-[center_40%]",
  },
  {
    src: "/about/IMG_0142.jpg",
    alt: "Max on a bridge in Bangkok at sunset, beside a Thai flag and the city skyline.",
    caption: "Bangkok, November 2025",
    position: "object-[center_62%]",
  },
  {
    src: "/about/IMG_1061.jpg",
    alt: "Max on the Hong Kong waterfront, with the skyline across the harbour.",
    caption: "Hong Kong, December 2025",
    position: "object-center",
  },
  {
    src: "/about/IMG_2058.jpg",
    alt: "Max at the end of a golf swing, looking out towards Arthur’s Seat.",
    caption: "Golf in Edinburgh, February 2026",
    position: "object-[center_60%]",
  },
];

export default function About() {
  return (
    <section id="about" className="border-t border-border bg-surface px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <h2 className="portfolio-heading">About me</h2>
          <div className="max-w-2xl space-y-4 text-pretty text-lg leading-relaxed text-muted">
            <p>
              I learn how things work by taking them apart, measuring them and putting them back together. That might be
              my 2006 Honda Civic, my 3D printer, or a set of government rules about drinks cans.
            </p>
            <p>
              English and Polish are both my native languages. I follow Formula 1, play golf off 20 and play chess at about 1200.
              In 2025 I spent a semester in Malaysia and saw as much of Asia as I could.
            </p>
            <p className="font-medium text-foreground">
              I’m looking for an internship in engineering or software where I can build and test real things.
            </p>
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {photos.map(({ src, alt, caption, position }) => (
            <li key={src} className="rise">
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-surface-alt">
                  <Image
                    src={src}
                    alt={alt}
                    fill
                    sizes="(min-width: 1152px) 273px, (min-width: 1024px) 23vw, 46vw"
                    className={`object-cover ${position}`}
                  />
                </div>
                <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
