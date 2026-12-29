import type { Stop as StopContent } from "@/lib/stops";
import { SocialLinks } from "./social-links";
import { StillPicture } from "./still-picture";

interface StopProps {
  stop: StopContent;
  isFirst: boolean;
  isLast: boolean;
}

export function Stop({ stop, isFirst, isLast }: StopProps) {
  const { id, scene, tone, title, text, links } = stop;
  const Heading = isFirst ? "h1" : "h2";
  return (
    <section
      id={id}
      className="stop"
      data-tone={tone}
      aria-labelledby={`${id}-title`}
    >
      <div className="picture">
        <StillPicture scene={scene} />
      </div>
      <div className="rail" />
      <div className="words">
        <Heading id={`${id}-title`}>{title}</Heading>
        <p>{text}</p>
        {links.length > 0 && (
          <div className="actions">
            {links.map(({ label, href }) => (
              <a key={href} className="button" href={href}>
                {label}
              </a>
            ))}
          </div>
        )}
        {isLast && <SocialLinks />}
      </div>
    </section>
  );
}
