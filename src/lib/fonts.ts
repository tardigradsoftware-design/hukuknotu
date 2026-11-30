import { continueRender, delayRender, staticFile } from "remotion";

const faces: [string, string, number][] = [
  ["Inter", "Inter-Medium.otf", 500],
  ["Inter", "Inter-SemiBold.otf", 600],
  ["Inter", "Inter-Bold.otf", 700],
  ["InterDisplay", "InterDisplay-Bold.otf", 700],
  ["InterDisplay", "InterDisplay-ExtraBold.otf", 800],
  ["InterDisplay", "InterDisplay-Black.otf", 900],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("fonts");
  Promise.all(
    faces.map(([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { weight: String(weight) });
      return f.load().then((ff) => document.fonts.add(ff));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
