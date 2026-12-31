# lockfile-guard

## 1.1.1

### Patch Changes

- 8521468: The development toolchain moves to Vitest 5, tsup 9, size-limit 14 and Changesets 3, with minor updates across ESLint, Prettier and typescript-eslint. TypeScript stays on 6.0 because typescript-eslint does not support 6.1 and later yet.
  
  The `yaml` dependency range moves to `^2.9.1`.
  
  npm audit reports no vulnerabilities.

## 1.1.0

### Minor Changes

- 3dbb718: Close three lockfile-tampering bypasses and harden the PR comment.

    - New `resolution-mismatch` rule (critical): a registry tarball URL must name the package and version it is recorded for, so `lodash@4.17.21` pointing at another package's tarball on the same registry is reported.
    - New `version-missing` rule (critical): an installed entry with no `version` that still downloads from somewhere is reported instead of silently dropped.
    - New `tarball-changed` rule (high): the same version with a different integrity hash for an algorithm both sides record. A `sha1` to `sha512` upgrade is not reported.
    - `ignore` no longer silences the tamper checks (`registry-mismatch`, `resolution-mismatch`, `version-missing`, `integrity-missing`, `tarball-changed`), because the name it matches comes from the lockfile the PR controls.
    - The Markdown report escapes package names, versions and `@` in evidence, so a crafted name can no longer hide the rest of the comment or ping a team. SARIF output handles entries without a version.

## 1.0.1

### Patch Changes

- 7bc6d21: Fix two bugs that made the tool misreport on real repositories.

    A git or directory resolution in a pnpm lockfile carries neither a tarball nor an integrity hash, so every one of them was reported as `integrity-missing` at high severity. The pnpm parser now records where such a package actually comes from, the way the npm parser already does, which silences the false positive and lets `registry-mismatch` judge it on the same terms.

    The composite action built its optional flags with `[ -n "$X" ] && args+=(...)` under `set -e`, so an empty `output` or `config` — the defaults — failed the step before the CLI ever ran.
