export type MemberLevelKey =
    | 'zombie'
    | 'apprentice'
    | 'cultured'
    | 'seasoned'
    | 'confirmed'
    | 'machine'
    | 'beast'
    | 'legend'
    | 'chosen';

/**
 * Chaque palier est défini par le nombre minimum de publications (feed +
 * nouvelles du village confondues) nécessaire pour l'atteindre, du plus
 * élevé au plus bas — le premier seuil franchi détermine le niveau.
 */
export const LEVEL_THRESHOLDS: { key: MemberLevelKey; min: number }[] = [
    { key: 'chosen', min: 501 },
    { key: 'legend', min: 251 },
    { key: 'beast', min: 101 },
    { key: 'machine', min: 61 },
    { key: 'confirmed', min: 31 },
    { key: 'seasoned', min: 16 },
    { key: 'cultured', min: 6 },
    { key: 'apprentice', min: 1 },
    { key: 'zombie', min: 0 },
];

export function getUserLevelKey(posts: number): MemberLevelKey {
    return LEVEL_THRESHOLDS.find((tier) => posts >= tier.min)?.key ?? 'zombie';
}
