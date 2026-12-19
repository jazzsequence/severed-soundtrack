import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Page } from "../../../components/site/section";
import { SectionHeading } from "../../../design-system/components/SectionHeading";
import { albums } from "../../../lib/site/catalog";
import { getLyrics } from "../../../lib/site/lyrics";
import { lyricsGroups } from "../../../lib/site/lyrics-index";
import { toLyricSummary } from "../../../lib/site/site-data";
import { LyricsList } from "../../../design-system/components/LyricsList";
import { P1Page } from "../../../components/site/p1-page";
import { features } from "../../../lib/band/config";
import { getP1Page } from "../../../lib/site/p1-content";
import { p1PageMetadata } from "../../../lib/site/p1-metadata";

export const revalidate = 86400;

export const generateMetadata = (): Promise<Metadata> => p1PageMetadata({ title: "Lyrics", description: "Every lyric, by album.", path: "/lyrics" });

async function LyricsFallback() {
  const lyrics = await getLyrics();
  return (
    <Page narrow>
      <SectionHeading as="h1" kicker="Words">Lyrics</SectionHeading>
      <LyricsList groups={lyricsGroups(lyrics.map(toLyricSummary), albums)} />
    </Page>
  );
}

/** The published P1 page when there is one, otherwise the code version above. */
export default async function LyricsRoute() {
  if (!features.lyrics) notFound();
  const doc = await getP1Page("/lyrics");
  return doc ? <P1Page data={doc} path="/lyrics" /> : <LyricsFallback />;
}
