import Image from "next/image";
import type { ProjectSection } from "@/data/projects";

export default function ProjectDetails({ sections }: { sections: ProjectSection[] }) {
  return (
    <div className="space-y-12">
      {sections.map(({ heading, body, images = [] }) => (
        <section key={heading} className="grid gap-x-10 gap-y-3 border-t border-border pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
          <h2 className="text-xl font-semibold tracking-tight">{heading}</h2>
          <div className="min-w-0">
            <ul className="max-w-2xl list-disc space-y-2 pl-5 leading-relaxed text-muted marker:text-copper">
              {body.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {images.length > 0 && (
              <div className={`mt-6 grid gap-4 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {images.map((src, index) => (
                  <Image
                    key={src}
                    src={src}
                    alt={`${heading}, photo ${index + 1} of ${images.length}`}
                    width={800}
                    height={600}
                    sizes="(min-width: 1024px) 340px, (min-width: 640px) 46vw, 94vw"
                    className="aspect-[4/3] h-auto w-full rounded-lg border border-border object-cover"
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
