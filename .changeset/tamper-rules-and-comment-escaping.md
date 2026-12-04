---
'lockfile-guard': minor
---

Close three lockfile-tampering bypasses and harden the PR comment.

- New `resolution-mismatch` rule (critical): a registry tarball URL must name the package and version it is recorded for, so `lodash@4.17.21` pointing at another package's tarball on the same registry is reported.
- New `version-missing` rule (critical): an installed entry with no `version` that still downloads from somewhere is reported instead of silently dropped.
- New `tarball-changed` rule (high): the same version with a different integrity hash for an algorithm both sides record. A `sha1` to `sha512` upgrade is not reported.
- `ignore` no longer silences the tamper checks (`registry-mismatch`, `resolution-mismatch`, `version-missing`, `integrity-missing`, `tarball-changed`), because the name it matches comes from the lockfile the PR controls.
- The Markdown report escapes package names, versions and `@` in evidence, so a crafted name can no longer hide the rest of the comment or ping a team. SARIF output handles entries without a version.
