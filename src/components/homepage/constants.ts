/** id of the element in the hero copy that hosts the compact 3D controls on small screens. */
export const HERO_CONTROLS_SLOT = "hero-controls-slot";

/** The catalogue pieces that furnish the hero room (placed by HERO_LAYOUT in HeroScene). */
export const HERO_PIECE_IDS = [
  "sorrento-sofa",
  "nimbus-lounge-chair",
  "travertine-drum-table",
  "oak-pedestal-side-table",
  "column-floor-lamp",
  "dune-wool-rug",
  "olive-tree",
  "mira-art-pair",
] as const;

/** The studio template with the hero room's furniture, for "Make it yours". */
export const HERO_TEMPLATE_HREF = "/studio?template=living-lounge";
