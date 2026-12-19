import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Merging a PR deletes its pr-N Pantheon environment. A merge a few minutes after opening (before the ~6 minute build
// finishes) used to fail this check afterwards: the wait step saw the build fail, or the accessibility step got 404s for
// five minutes, and GitHub mailed a failure report for a PR that had already been merged. The wait and verify steps now
// do not fail the job themselves; a last step fails it only if the PR is still open. These tests pin that shape in
// the active workflow and in the example a new site installs, which must not drift apart.
const FILES = [".github/workflows/test-deployed-site.yml", "examples/workflows/test-deployed-site.yml"];

/** The workflow's steps keyed by name: each chunk starts at its `- name:` line. */
function steps(file: string): Record<string, string> {
  const chunks = readFileSync(file, "utf8").split(/\n(?= {6}- name: )/).slice(1);
  return Object.fromEntries(chunks.map((c) => [/- name: (.+)/.exec(c)![1], c]));
}

describe.each(FILES)("%s", (file) => {
  const s = steps(file);
  const wait = s["Wait for Pantheon build and deployment to complete"];
  const verify = s["Verify Pantheon site is accessible"];
  const last = s["Fail unless the pull request was merged or closed"];

  it("lets the wait and verify steps fail without failing the job on their own", () => {
    expect(wait).toMatch(/id: wait/);
    expect(wait).toMatch(/continue-on-error: true/);
    expect(verify).toMatch(/id: verify/);
    expect(verify).toMatch(/continue-on-error: true/);
  });

  it("does not verify the site when the wait step failed", () => {
    expect(verify).toMatch(/if: steps\.wait\.outcome == 'success'/);
  });

  it("ends with a step that fails the job unless the pull request is closed", () => {
    expect(last, "the closing step is missing").toBeDefined();
    expect(Object.keys(s).at(-1)).toBe("Fail unless the pull request was merged or closed");
    expect(last).toMatch(/if: always\(\) && \(steps\.wait\.outcome == 'failure' \|\| steps\.verify\.outcome == 'failure'\)/);
    expect(last).toMatch(/pulls\/\$\{\{ github\.event\.pull_request\.number \}\}/);
    expect(last).toMatch(/\[ "\$STATE" != "open" \]/);
    expect(last).toMatch(/exit 0/);
    expect(last).toMatch(/exit 1/);
  });

  it("can read the pull request with the job's token", () => {
    expect(readFileSync(file, "utf8")).toMatch(/permissions:\n {2}contents: read\n {2}pull-requests: read/);
  });
});

// Several merges to main in a few minutes queue Pantheon deploys to dev: the check for the first commit saw the deploy
// still WORKING after 10 minutes and failed, as did the checks for the commits behind it. Only the newest commit's
// result matters, so a newer run cancels an older one (a cancelled run is not a failure and sends no report), and
// the wait gets long enough for a queued deploy.
describe.each(FILES)("%s under a burst of pushes", (file) => {
  const text = readFileSync(file, "utf8");

  it("cancels a superseded run instead of letting it fail", () => {
    expect(text).toMatch(/\nconcurrency:\n {2}group: test-deployed-site-\$\{\{ github\.ref \}\}\n {2}cancel-in-progress: true\n/);
  });

  it("waits longer than the action's 10 minute default, inside a job limit that leaves room for the accessibility check", () => {
    const wait = /uses: jazzsequence\/pantheon-wait-for-build@v2\n\s+with:[\s\S]*?timeout-minutes: (\d+)/.exec(text);
    expect(wait, "the wait step sets timeout-minutes").not.toBeNull();
    const job = /\n {4}timeout-minutes: (\d+)\n/.exec(text);
    expect(Number(wait![1])).toBeGreaterThanOrEqual(20);
    expect(Number(job![1])).toBeGreaterThanOrEqual(Number(wait![1]) + 10);
  });
});

describe("the active workflow and the example stay in step", () => {
  it("differ only in the header comment and the Pantheon site name", () => {
    const body = (f: string) => {
      const text = readFileSync(f, "utf8");
      return text.slice(text.indexOf("\non:")).replace(/PANTHEON_SITE_NAME: .+/, "PANTHEON_SITE_NAME: x");
    };
    expect(body(FILES[0])).toBe(body(FILES[1]));
  });
});
