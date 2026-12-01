import data from "./photography-imports.json" with { type: "json" };
import type { PhotographySeriesDefinition, PhotographyStyle } from "./photography-series";
import type { PhotographyDisplayPreference } from "./photography-display";

// Public output only. Private filenames, EXIF/GPS, source paths and receipts
// remain in the importer's private archive and never enter this index.
export const PHOTOGRAPHY_IMPORTS = data as {
  version: number;
  photos: Array<{ id: string; src: string; width: number; height: number;
    project: string; title: string; styles: PhotographyStyle[] }>;
  projects: PhotographySeriesDefinition[];
  selections: Record<string, PhotographyDisplayPreference>;
};
