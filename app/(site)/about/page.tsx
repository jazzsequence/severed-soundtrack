import type { Metadata } from "next";

import { Page } from "../../../components/site/section";
import { ButtonLink } from "../../../design-system/components/Button";
import { band, features } from "../../../lib/band/config";
import { pageMetadata } from "../../../lib/site/seo";
import { JsonLd } from "../../../components/site/json-ld";
import { getP1Page, rootProp } from "../../../lib/site/p1-content";
import { artistData } from "../../../lib/site/structured-data";
import { LightboxImage } from "../../../design-system/components/LightboxImage";
import { P1Page } from "../../../components/site/p1-page";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getP1Page("/about");
  return pageMetadata({
    title: rootProp(doc, "title") ?? "About",
    description: rootProp(doc, "description") ?? band.description,
    path: "/about",
    image: "/images/severed-elevator-poster.jpg",
  });
}

/** Renders the published P1 page when there is one; otherwise this copy. */
export default async function About() {
  const doc = await getP1Page("/about");
  if (doc) {
    return (
      <>
        <JsonLd data={artistData()} />
        <P1Page data={doc} path="/about" />
      </>
    );
  }
  return (
    <Page>
      <JsonLd data={artistData()} />
      <div className="grid items-start gap-10 md:grid-cols-[22rem_1fr]">
        <LightboxImage src="/images/severed-elevator-poster.jpg" alt="Poster: in an elevator doorway, a man's face is split between a smiling office worker and a wild-eyed double lit in blue." width={1024} height={1536} fetchPriority="high" className="w-full rounded-card border border-line" />
        <div className="space-y-6">
          <p className="font-kicker text-3xl text-accent">About</p>
          <h1 className="text-metal font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
            {band.name}
          </h1>
          {/* No song count here or anywhere: the tracklist grows until the campaign ends. */}
          <div className="space-y-4 text-lg leading-8 text-muted">
            <p>
              {band.name} is an out-of-game rock opera for a Mage: the Ascension chronicle set in the 1990s Bay Area. It is not a real
              band, and it is not part of the world the characters live in: it is the soundtrack to the campaign.
            </p>
            <p>
              Every track is sung by a character or a narrator. Some are player characters, some are the people they meet, and one is the
              building itself. The songs are written after the sessions they come from, so they can say what nobody at the table could.
            </p>
            <p>The rock opera is still being written, one song at a time, until the campaign ends.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/listen">Listen</ButtonLink>
            {features.lyrics && <ButtonLink href="/lyrics" variant="outline">Lyrics</ButtonLink>}
            {features.tour && <ButtonLink href="/tour" variant="outline">Tour dates</ButtonLink>}
            {features.press && <ButtonLink href="/press" variant="outline">Press</ButtonLink>}
          </div>
        </div>
      </div>
    </Page>
  );
}
