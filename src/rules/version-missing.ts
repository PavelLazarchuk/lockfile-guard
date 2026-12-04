import { changedPackage } from '../model';
import type { Rule } from './types';

/**
 * npm writes a `version` for every package it installs. An entry without one cannot be checked
 * against the registry by any other rule, so it is reported instead of skipped.
 */
const rule: Rule = {
    id: 'version-missing',
    severity: 'critical',
    needsNetwork: false,
    ignorable: false,
    description: 'An installed lockfile entry has no version, so nothing else can check it.',
    check({ change }) {
        if (change.kind === 'removed') return null;

        const pkg = changedPackage(change);
        if (pkg.version !== '') return null;

        return {
            evidence:
                pkg.resolved === undefined
                    ? `${pkg.path} has no version`
                    : `${pkg.path} has no version but resolves to ${pkg.resolved}`,
        };
    },
};

export default rule;
