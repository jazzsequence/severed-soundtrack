import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Page } from "../../../../components/site/section";
import { LyricsBlock } from "../../../../design-system/components/LyricsBlock";
import { albumTitle, trackVoice } from "../../../../lib/site/catalog";
import { getLyric, getLyrics, lyricText, type Lyric } from "../../../../lib/site/lyrics";
import { loadLyricPage } from "../../../../lib/site/lyric-page";
import { AppLink } from "../../../../design-system/components/AppLink";
import { Breadcrumbs } from "../../../../components/site/breadcrumbs";
import { JsonLd } from "../../../../components/site/json-ld";
import { P1Page } from "../../../../components/site/p1-page";
import { features } from "../../../../lib/band/config";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../../../lib/site/seo";

type Props = { params: Promise<{ slug: string }> };

// A P1 page for the song (one published at `/lyrics/<slug>`) is read when the page is built, and a song page is kept for up to a day
// like every page that reads P1. Publishing that page from the P1 editor refreshes it sooner (the SDK calls revalidatePath for the
// page's path); a change made any other way waits for this window. Must be a literal: Next reads it statically.
export const revalidate = 86400;

export async function generateStaticParams() {
  return features.lyrics ? (await getLyrics()).map((l) => ({ slug: l.slug })) : [];
}

// From the repo whatever P1 holds, so a song's title and description do not depend on P1 being up or on the page being written.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lyric = await getLyric((await params).slug);
  return lyric
    ? pageMetadata({ title: `${lyric.title} lyrics`, description: `Lyrics to ${lyric.title} by ${SITE_NAME}.`, path: `/lyrics/${lyric.slug}`, type: "music.song" })
    : {};
}

const lyricJsonLd = (lyric: Lyric) => (
  <JsonLd
    data={{
      "@context": "https://schema.org",
      "@type": "MusicComposition",
      "@id": absoluteUrl(`/lyrics/${lyric.slug}`),
      url: absoluteUrl(`/lyrics/${lyric.slug}`),
      name: lyric.title,
      lyrics: { "@type": "CreativeWork", text: lyricText(lyric) },
    }}
  />
);

/** The published P1 page for this song when there is one (the `/lyrics/:slug` template or a page of its own), otherwise the code version. */
export default async function LyricPage({ params }: Props) {
  const found = await loadLyricPage((await params).slug);
  if (!found) notFound();
  const { lyric, doc } = found;
  const path = `/lyrics/${lyric.slug}`;
  const trail = [{ name: "Home", href: "/" }, { name: "Lyrics", href: "/lyrics" }, { name: lyric.title, href: path }];
  if (doc) {
    return (
      <>
        {/* The breadcrumbs and structured data come from the repo, so every song has them whatever the page holds. */}
        <div className="mx-auto w-full max-w-3xl px-6 pt-14">
          <Breadcrumbs trail={trail} />
        </div>
        {lyricJsonLd(lyric)}
        <P1Page data={doc} path={path} />
      </>
    );
  }
  return (
    <Page narrow>
      <Breadcrumbs trail={trail} />
      {lyricJsonLd(lyric)}
      <LyricsBlock title={lyric.title} album={albumTitle(lyric.album)} voice={trackVoice(lyric.slug)} sections={lyric.sections} />
      <AppLink href="/lyrics" className="inline-block text-sm text-accent-2 underline-offset-4 hover:underline">
        All lyrics
      </AppLink>
    </Page>
  );
}
