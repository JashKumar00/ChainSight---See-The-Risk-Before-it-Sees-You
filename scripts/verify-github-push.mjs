/**
 * verify-github-push.mjs
 *
 * Verifies the ChainSight project has been pushed to GitHub.
 * Compares local tracked files vs remote tree (file-by-file) and
 * writes a verification record to scripts/github-push-verification.json.
 *
 * Usage: node scripts/verify-github-push.mjs
 */

import { ReplitConnectors } from "@replit/connectors-sdk";
import { execSync } from "child_process";
import { writeFileSync, mkdirSync } from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

const OWNER = "JashKumar00";
const REPO = "ChainSight---See-The-Risk-Before-it-Sees-You";
const GITHUB_URL = `https://github.com/${OWNER}/${REPO}`;

async function main() {
  const connectors = new ReplitConnectors();

  async function githubRequest(endpoint) {
    const response = await connectors.proxy("github", endpoint, { method: "GET" });
    const data = await response.json();
    if (response.status >= 400) {
      throw new Error(`GitHub API error ${response.status}: ${JSON.stringify(data)}`);
    }
    return data;
  }

  console.log("=== ChainSight GitHub Push Verification ===\n");

  const repo = await githubRequest(`/repos/${OWNER}/${REPO}`);
  console.log(`Repository:     ${repo.full_name}`);
  console.log(`URL:            ${repo.html_url}`);
  console.log(`Visibility:     ${repo.private ? "private" : "public"}`);
  console.log(`Default branch: ${repo.default_branch}`);
  console.log(`Created at:     ${repo.created_at}`);

  const branchData = await githubRequest(`/repos/${OWNER}/${REPO}/branches/${repo.default_branch}`);
  const latestCommitSha = branchData.commit.sha;
  const latestCommitMsg = branchData.commit.commit.message;
  console.log(`\nLatest commit SHA: ${latestCommitSha}`);
  console.log(`Latest commit msg: ${latestCommitMsg}`);

  const tree = await githubRequest(
    `/repos/${OWNER}/${REPO}/git/trees/${repo.default_branch}?recursive=1`
  );
  const remoteFiles = new Set(
    tree.tree.filter((t) => t.type === "blob").map((t) => t.path)
  );

  const localFiles = execSync("git ls-files", { cwd: process.cwd() })
    .toString()
    .trim()
    .split("\n")
    .filter(Boolean);
  const localFileSet = new Set(localFiles);

  const missingFromRemote = localFiles.filter((f) => !remoteFiles.has(f));
  const extraOnRemote = [...remoteFiles].filter((f) => !localFileSet.has(f));

  console.log(`\nLocal tracked files:         ${localFiles.length}`);
  console.log(`Remote files on GitHub:      ${remoteFiles.size}`);
  console.log(`Files missing from remote:   ${missingFromRemote.length}`);
  if (missingFromRemote.length > 0) {
    missingFromRemote.forEach((f) => console.log(`  MISSING: ${f}`));
  }
  console.log(`Extra files only on remote:  ${extraOnRemote.length}`);
  if (extraOnRemote.length > 0) {
    extraOnRemote.forEach((f) => console.log(`  EXTRA: ${f}`));
  }

  const localOrigin = execSync("git remote get-url origin 2>&1 || echo 'not set'", {
    cwd: process.cwd(),
  })
    .toString()
    .trim();
  console.log(`\nLocal origin remote: ${localOrigin}`);
  const originMatches = localOrigin.includes(REPO);
  console.log(`Origin matches expected: ${originMatches ? "YES ✓" : "NO ✗"}`);

  const record = {
    verifiedAt: new Date().toISOString(),
    repository: repo.full_name,
    repositoryUrl: GITHUB_URL,
    latestCommitSha,
    latestCommitMessage: latestCommitMsg,
    createdAt: repo.created_at,
    visibility: repo.private ? "private" : "public",
    localFileCount: localFiles.length,
    remoteFileCount: remoteFiles.size,
    filesMatchedCount: localFiles.filter((f) => remoteFiles.has(f)).length,
    missingFromRemote,
    extraOnRemote,
    localOriginRemote: localOrigin,
    originMatchesExpected: originMatches,
    repoCreationMethod: "GitHub REST Git Data API via Replit Connectors proxy",
    notes: [
      "3 large PNG images were compressed (ImageMagick) to fit the 1 MB proxy body limit.",
      "chainsight-deck.pdf (3 MB) exceeds the proxy limit and is excluded — regenerate from artifacts/chainsight-deck/ source.",
      "README.md on GitHub was created by the push process (not a pre-existing local file).",
    ],
  };

  const recordPath = new URL("./github-push-verification.json", import.meta.url);
  writeFileSync(fileURLToPath(recordPath), JSON.stringify(record, null, 2));
  console.log(`\nVerification record saved to: scripts/github-push-verification.json`);

  console.log("\n=== Verification Complete ===");
  console.log(`GitHub Repository: ${GITHUB_URL}`);

  if (missingFromRemote.length > 0 || !originMatches) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Verification failed:", err.message);
  process.exit(1);
});
