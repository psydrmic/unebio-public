import {
    Crown,
    HeartHandshake,
    Landmark,
    Moon,
    Sprout,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type MemberBadgeKey =
    | 'discreet'
    | 'newcomer'
    | 'active'
    | 'devoted'
    | 'pillar'
    | 'legend';

const ICONS: Record<MemberBadgeKey, LucideIcon> = {
    discreet: Moon,
    newcomer: Sprout,
    active: Users,
    devoted: HeartHandshake,
    pillar: Landmark,
    legend: Crown,
};

const COLORS: Record<MemberBadgeKey, string> = {
    discreet: 'text-neutral-500 dark:text-neutral-400',
    newcomer: 'text-emerald-600 dark:text-emerald-500',
    active: 'text-blue-700 dark:text-blue-400',
    devoted: 'text-rose-600 dark:text-rose-500',
    pillar: 'text-amber-700 dark:text-amber-500',
    legend: 'text-fuchsia-700 dark:text-fuchsia-400',
};

export function MemberBadge({
    badgeKey,
    size = 14,
    className = '',
}: {
    badgeKey: string;
    size?: number;
    className?: string;
}) {
    const { t } = useTranslation('common');
    const key = (badgeKey in ICONS ? badgeKey : 'newcomer') as MemberBadgeKey;
    const Icon = ICONS[key];

    return (
        <span
            className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${COLORS[key]} ${className}`}
            title={t(`badges.description.${key}`)}
        >
            <Icon size={size} className="shrink-0" />
            {t(`badges.titles.${key}`)}
        </span>
    );
}
