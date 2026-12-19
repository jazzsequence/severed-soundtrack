import { AwsClient } from "aws4fetch";

/**
 * Lists object keys in the audio bucket via the R2 S3 API (read-only token, server-side only).
 * A page keeps the listing it rendered with for as long as the page is cached (a day, see `revalidate` in app/(site)). A new upload
 * therefore shows on a page after that day, after a deploy, or when the page is republished from the P1 editor; P1 is not told about
 * the bucket, so nothing refreshes a page for an upload.
 *
 * The `next: { revalidate }` option on the fetch below does not reach Next today: aws4fetch builds a new Request from the signed options and calls fetch with no init,
 * which drops `next` (seen on a local build: the pages' window stayed a day). Do not make it take effect without meaning to: Next takes the
 * smallest revalidate among a page's own and its fetches', so by that rule honouring it would pull every page that lists the bucket
 * down to five minutes (not tried).
 * If credentials are missing or the call fails, no track is treated as available: the UI
 * shows "Audio unavailable" rather than a dead player.
 */
export const AUDIO_REVALIDATE_SECONDS = 300;

export async function listAudioKeys(): Promise<Set<string>> {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) return new Set();

  const client = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: "s3",
    region: "auto",
  });
  const keys = new Set<string>();
  let token: string | undefined;
  try {
    do {
      const url = new URL(`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}`);
      url.searchParams.set("list-type", "2");
      if (token) url.searchParams.set("continuation-token", token);
      const res = await client.fetch(url, { next: { revalidate: AUDIO_REVALIDATE_SECONDS } });
      if (!res.ok) throw new Error(`R2 list failed: ${res.status}`);
      const xml = await res.text();
      for (const m of xml.matchAll(/<Key>([^<]+)<\/Key>/g)) keys.add(m[1]);
      token = /<IsTruncated>true<\/IsTruncated>/.test(xml)
        ? xml.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/)?.[1]
        : undefined;
    } while (token);
  } catch (err) {
    console.error("[audio] could not list bucket:", err instanceof Error ? err.message : err);
    return new Set();
  }
  return keys;
}
