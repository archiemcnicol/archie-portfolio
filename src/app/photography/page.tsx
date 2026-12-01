import type { Metadata } from "next";
import { PhotographyExplorer } from "@/components/photography-explorer";
import { PORTFOLIO_ARCHIVE_PHOTOS } from "@/lib/portfolio-archive";
import {
  buildPhotographyCatalogue,
  PHOTOGRAPHY_SERIES,
} from "@/lib/photography-final-taxonomy";
import { PHOTOGRAPHY_DISPLAY, selectPhotographyDisplay } from "@/lib/photography-display";
import styles from "./photography.module.css";

export const metadata: Metadata = {
  title: "Photography — Archie McNicol",
  description:
    "Travel, aerial, architecture, event and lifestyle photography by Archie McNicol, organised into destination-led shoots with a filterable public archive.",
  alternates: { canonical: "/photography" },
};

const EXCLUDED_PHOTO_NAMES = new Set([
  "IMG_2473.jpg",
  "IMG_2469.jpg",
  "Screenshot_20200502-010759_Instagram-Enhanced.jpg",
]);

const RAW_PHOTOS = PORTFOLIO_ARCHIVE_PHOTOS.filter(
  (photo) => !EXCLUDED_PHOTO_NAMES.has(photo.originalName),
);

const PHOTOS = buildPhotographyCatalogue(RAW_PHOTOS);

const SERIES = PHOTOGRAPHY_SERIES.filter((series) => series.public)
  .map((series) => {
    const seriesPhotos = PHOTOS.filter((photo) => photo.seriesSlug === series.slug);
    const preference = PHOTOGRAPHY_DISPLAY[series.slug];

    const { cover, hover } = selectPhotographyDisplay(seriesPhotos, preference, series.coverId);

    return {
      slug: series.slug,
      title: series.title,
      kicker: series.kicker,
      location: series.location,
      description: series.description,
      sortDate: series.sortDate,
      count: seriesPhotos.length,
      cover: cover
        ? { src: cover.src, width: cover.width, height: cover.height }
        : null,
      hover: hover
        ? { src: hover.src, width: hover.width, height: hover.height }
        : null,
      coverPosition: preference?.coverPosition,
      hoverPosition: preference?.hoverPosition,
    };
  })
  .filter((series) => series.count > 0);

export default function PhotographyPage() {
  return (
    <main className={`${styles.page} photography-page`}>
      <h1 className={styles.visuallyHidden}>Photography by Archie McNicol</h1>
      <PhotographyExplorer photos={PHOTOS} series={SERIES} />
    </main>
  );
}
