import type { Rule } from './types';

function digests(integrity: string | undefined): Map<string, string> {
    const byAlgorithm = new Map<string, string>();

    for (const token of (integrity ?? '').split(/\s+/)) {
        const dash = token.indexOf('-');
        if (dash > 0) byAlgorithm.set(token.slice(0, dash), token.slice(dash + 1).split('?')[0]!);
    }

    return byAlgorithm;
}

/**
 * A published version is immutable, so the same version with a different hash is a different
 * tarball. Only a hash both sides record is compared: npm upgrading `sha1-` to `sha512-` changes
 * the string without saying anything about the content.
 */
const rule: Rule = {
    id: 'tarball-changed',
    severity: 'high',
    needsNetwork: false,
    ignorable: false,
    description: 'The same version now points at a tarball with a different integrity hash.',
    check({ change }) {
        if (change.kind !== 'resolution-changed' && change.kind !== 'integrity-changed')
            return null;

        const before = digests(change.from.integrity);

        for (const [algorithm, digest] of digests(change.to.integrity)) {
            const previous = before.get(algorithm);

            if (previous !== undefined && previous !== digest)
                return {
                    evidence: `${algorithm} changed for the same version ${change.to.version}${
                        change.kind === 'resolution-changed'
                            ? `, now from ${change.to.resolved ?? 'nowhere'}`
                            : ''
                    }`,
                };
        }

        return null;
    },
};

export default rule;
