import { changedPackage } from '../model';
import { isHttpUrl } from '../registries';
import type { Rule } from './types';

/**
 * A registry tarball is `<registry>/<name>/-/<basename>-<version>.tgz` (Verdaccio also writes
 * the full scoped name as the file). A lockfile that keeps `lodash@4.17.21` but points `resolved`
 * at another package's tarball on the same registry passes `registry-mismatch` and every metadata
 * rule, which all look at the name and version — so the URL itself has to name them. A URL that is
 * not shaped like a registry tarball (a GitHub release, GitHub Packages' download path) is a plain
 * remote tarball and is left to `registry-mismatch`.
 */
const rule: Rule = {
    id: 'resolution-mismatch',
    severity: 'critical',
    needsNetwork: false,
    ignorable: false,
    description:
        'A registry tarball URL does not belong to the package and version it is recorded for.',
    check({ change }) {
        if (change.kind === 'removed') return null;

        const pkg = changedPackage(change);
        if (pkg.resolved === undefined || pkg.version === '' || !isHttpUrl(pkg.resolved))
            return null;

        let path: string;

        try {
            path = new URL(pkg.resolved).pathname.replace(/%40/gi, '@').replace(/%2f/gi, '/');
        } catch {
            return { evidence: `resolves to an unreadable URL ${pkg.resolved}` };
        }

        if (!path.includes('/-/')) return null;

        const basename = pkg.name.slice(pkg.name.lastIndexOf('/') + 1);
        const tails = [basename, pkg.name].map(file => `/${pkg.name}/-/${file}-${pkg.version}.tgz`);

        const matches = tails.some(
            tail => path.endsWith(tail) && !path.slice(0, -tail.length).includes('/-/')
        );

        if (matches) return null;

        return {
            evidence: `resolves to ${pkg.resolved}, which is not the tarball of version ${pkg.version}`,
        };
    },
};

export default rule;
