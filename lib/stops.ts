import type { SceneName } from "./scenes.ts";

export type Tone = "sky" | "navy" | "red" | "yellow";

/** Background of each tone, also used for the browser's own toolbar. */
export const toneColors: Record<Tone, string> = {
  sky: "#8fd0ee",
  navy: "#1c2a5e",
  red: "#d62f23",
  yellow: "#ffc832",
};

export interface StopLink {
  label: string;
  href: string;
}

export interface Stop {
  id: string;
  scene: SceneName;
  tone: Tone;
  title: string;
  text: string;
  links: StopLink[];
}

export const EMAIL = "hello@stevenmckinnon.co.uk";

export const stops: Stop[] = [
  {
    id: "steve",
    scene: "steve",
    tone: "sky",
    title: "Steve McKinnon",
    text: "Films wrestling, takes photographs, builds apps. Scroll, or give it a poke.",
    links: [],
  },
  {
    id: "camera",
    scene: "broadcast",
    tone: "navy",
    title: "Camera operator",
    text: "WWE and ICW. Live, with no second take.",
    links: [
      { label: "WWE", href: "https://www.wwe.com" },
      { label: "ICW", href: "https://www.insanewrestling.co.uk/" },
    ],
  },
  {
    id: "photos",
    scene: "stills",
    tone: "red",
    title: "Photographer",
    text: "Portraits, fashion and sport.",
    links: [
      { label: "See the photographs", href: "https://stevenmckinnon.co.uk" },
    ],
  },
  {
    id: "code",
    scene: "website",
    tone: "yellow",
    title: "Front-end developer",
    text: "By day I build what other teams build with.",
    links: [{ label: "See the portfolio", href: "https://stevemckinnon.co.uk" }],
  },
  {
    id: "snag",
    scene: "snag",
    tone: "sky",
    title: "Snag",
    text: "A snail in a site hat who inspects your app's screens.",
    links: [{ label: "Meet the snail", href: "https://thesnag.app" }],
  },
  {
    id: "bin-man",
    scene: "binMan",
    tone: "navy",
    title: "Bin Man",
    text: "A crab in hi-vis who clears out your Mac.",
    links: [{ label: "Meet the crab", href: "https://thebinman.app" }],
  },
  {
    id: "dashbar",
    scene: "dashbar",
    tone: "red",
    title: "Dashbar",
    text: "Keeps an eye on your coding agents from the menu bar.",
    links: [{ label: "See Dashbar", href: "https://usedashbar.com" }],
  },
  {
    id: "caley",
    scene: "caley",
    tone: "yellow",
    title: "Caley",
    text: "Sends the invoices, then chases them.",
    links: [{ label: "See Caley", href: "https://caley.app" }],
  },
  {
    id: "marquee",
    scene: "marquee",
    tone: "sky",
    title: "Marquee TV",
    text: "Your own playlists, on iPhone, iPad and Apple TV.",
    links: [
      {
        label: "Get Marquee TV",
        href: "https://apps.apple.com/gb/app/marquee-tv/id6832108013",
      },
    ],
  },
  {
    id: "hello",
    scene: "letter",
    tone: "navy",
    title: "Say hello",
    text: EMAIL,
    links: [{ label: "Email me", href: `mailto:${EMAIL}` }],
  },
];

/** The short names used in the All links list, in the same order as the page. */
export const allLinks: StopLink[] = [
  { label: "WWE", href: stops[1].links[0].href },
  { label: "ICW", href: stops[1].links[1].href },
  { label: "Photographs", href: stops[2].links[0].href },
  { label: "Portfolio", href: stops[3].links[0].href },
  ...stops
    .slice(4, 9)
    .map(({ title, links }) => ({ label: title, href: links[0].href })),
  { label: "Email", href: stops[9].links[0].href },
];
