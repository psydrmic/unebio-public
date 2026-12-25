/**
 * Échelle de couleur divergente pour l'anomalie de température (°C par
 * rapport à 1850-1900) : bleu sous la référence préindustrielle, neutre
 * autour de 0, puis jaune -> orange -> rouge à mesure que l'anomalie
 * augmente. Utilisée par le calendrier quotidien/mensuel du tableau de
 * bord (anomaly-calendar.tsx).
 */

type ColorStop = [threshold: number, color: string];

const STOPS: ColorStop[] = [
    [-1, '#1d4ed8'], // bleu (plus froid que la référence)
    [-0.25, '#93c5fd'],
    [0.25, '#e5e7eb'], // neutre, proche de la référence 1850-1900
    [0.75, '#fde68a'],
    [1.25, '#fb923c'],
    [1.75, '#ef4444'],
    [2.5, '#991b1b'], // rouge foncé (anomalie très élevée)
];

function hexToRgb(hex: string): [number, number, number] {
    const value = parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mix(a: string, b: string, t: number): string {
    const [ar, ag, ab] = hexToRgb(a);
    const [br, bg, bb] = hexToRgb(b);
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return `rgb(${r}, ${g}, ${bl})`;
}

/** Couleur de fond pour une anomalie donnée (°C par rapport à 1850-1900). */
export function anomalyColor(value: number): string {
    if (value <= STOPS[0][0]) return STOPS[0][1];

    for (let i = 1; i < STOPS.length; i++) {
        const [threshold, color] = STOPS[i];
        if (value <= threshold) {
            const [prevThreshold, prevColor] = STOPS[i - 1];
            const t = (value - prevThreshold) / (threshold - prevThreshold);
            return mix(prevColor, color, t);
        }
    }

    return STOPS[STOPS.length - 1][1];
}

/** Texte lisible (clair ou foncé) par-dessus anomalyColor(value). */
export function anomalyTextColor(value: number): string {
    // Les teintes claires du milieu de l'échelle (neutre à jaune) appellent
    // du texte foncé ; les teintes très saturées (bleu, orange, rouge)
    // appellent du texte blanc.
    return value > -0.25 && value < 1 ? '#111827' : '#f9fafb';
}
