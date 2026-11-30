import { continueRender, delayRender, staticFile } from "remotion";

const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

type Face = { family: string; file: string; weight: number; style?: string; range?: string };

const faces: Face[] = [
  { family: "Inter", file: "Inter-Medium.otf", weight: 500 },
  { family: "Inter", file: "Inter-SemiBold.otf", weight: 600 },
  { family: "Inter", file: "Inter-Bold.otf", weight: 700 },
  { family: "InterDisplay", file: "InterDisplay-Bold.otf", weight: 700 },
  { family: "InterDisplay", file: "InterDisplay-ExtraBold.otf", weight: 800 },
  { family: "InterDisplay", file: "InterDisplay-Black.otf", weight: 900 },
];
// Fontsource woff2 dosyaları alt kümelere bölünmüş: latin + latin-ext (Türkçe ş, ğ, İ)
const sub = (family: string, base: string, weight: number, style = "normal") => [
  { family, file: `${base}-latin-${weight}-${style}.woff2`, weight, style, range: LATIN },
  { family, file: `${base}-latin-ext-${weight}-${style}.woff2`, weight, style, range: LATIN_EXT },
];
faces.push(
  ...sub("Caveat", "caveat", 700),
  ...sub("Playfair", "playfair-display", 900),
  ...sub("Playfair", "playfair-display", 900, "italic"),
  ...sub("Playfair", "playfair-display", 700, "italic"),
  ...sub("PlexMono", "ibm-plex-mono", 500),
  ...sub("PlexMono", "ibm-plex-mono", 600),
);

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("fonts");
  Promise.all(
    faces.map((x) => {
      const f = new FontFace(x.family, `url(${staticFile(`fonts/${x.file}`)})`, {
        weight: String(x.weight),
        style: x.style ?? "normal",
        ...(x.range ? { unicodeRange: x.range } : {}),
      });
      return f.load().then((ff) => document.fonts.add(ff));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
