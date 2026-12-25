import { Link, usePage } from '@inertiajs/react';
import AdSlot from '@/components/ad-slot';
import SeoHead from '@/components/seo-head';
import {
    ArrowRight,
    Compass,
    Heart,
    MessageCircle,
    Rss,
    Sparkles,
    Tag,
    UserRound,
    Users,
    Video,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import InstallAppButton from '@/components/install-app-button';
import LanguageSwitcher from '@/components/language-switcher';
import { login, register } from '@/routes';

type Feature = {
    key: string;
    icon: typeof UserRound;
    iconClass: string;
    borderClass: string;
    live?: boolean;
};

const features: Feature[] = [
    {
        key: 'profile',
        icon: UserRound,
        iconClass: 'from-sky-500 to-cyan-400',
        borderClass: 'border-sky-100',
    },
    {
        key: 'relations',
        icon: Users,
        iconClass: 'from-blue-600 to-sky-500',
        borderClass: 'border-blue-100',
    },
    {
        key: 'chat',
        icon: MessageCircle,
        iconClass: 'from-indigo-600 to-blue-500',
        borderClass: 'border-indigo-100',
    },
    {
        key: 'feed',
        icon: Rss,
        iconClass: 'from-cyan-500 to-teal-400',
        borderClass: 'border-cyan-100',
    },
    {
        key: 'discoveries',
        icon: Compass,
        iconClass: 'from-violet-600 to-blue-500',
        borderClass: 'border-violet-100',
    },
    {
        key: 'live',
        icon: Video,
        iconClass: 'from-sky-500 to-blue-600',
        borderClass: 'border-sky-100',
        live: true,
    },
    {
        key: 'classifiedAds',
        icon: Tag,
        iconClass: 'from-blue-700 to-cyan-500',
        borderClass: 'border-blue-100',
    },
    {
        key: 'singles',
        icon: Heart,
        iconClass: 'from-pink-500 to-rose-400',
        borderClass: 'border-pink-100',
    },
];

export default function Welcome({ currentYear }: { currentYear: number }) {
    const { t } = useTranslation('welcome');
    const { auth, publicUrl } = usePage().props;

    return (
        <>
            <SeoHead
                title={t('meta.ogTitle')}
                description={t('meta.ogDescription')}
                image="/images/cover.jpg"
            >
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'WebSite',
                        name: t('meta.title'),
                        url: publicUrl,
                    })}
                </script>
            </SeoHead>

            <div className="min-h-screen overflow-x-hidden bg-white text-slate-950">
                {/* Navigation */}
                <header className="absolute inset-x-0 top-0 z-20">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
                        <Link
                            href="/"
                            className="group flex items-center gap-2.5"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 p-1.5 shadow-lg ring-1 shadow-sky-950/10 ring-white/40 transition group-hover:scale-105">
                                <img
                                    src="/images/logo.svg"
                                    alt="Unebio.com"
                                    className="h-full w-full"
                                />
                            </div>
                            <span className="text-xl font-black tracking-tight text-white drop-shadow sm:text-2xl">
                                Unebio<span className="text-sky-200">.com</span>
                            </span>
                        </Link>

                        <nav className="flex items-center gap-1.5 sm:gap-2">
                            <InstallAppButton className="border border-white/30 bg-white/10 text-white hover:bg-white/20" />
                            <LanguageSwitcher className="border-white/30 bg-white/10 text-white [&_button]:text-white/80 [&_button[aria-pressed=true]]:text-sky-700" />
                            {auth.user ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-sky-700 shadow-lg shadow-sky-950/10 transition hover:-translate-y-0.5 hover:bg-sky-50 sm:px-5"
                                >
                                    {t('nav.goToApp')}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:px-4"
                                    >
                                        {t('nav.login')}
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-sky-700 shadow-lg shadow-sky-950/10 transition hover:-translate-y-0.5 hover:bg-sky-50 sm:px-5"
                                    >
                                        {t('nav.register')}
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main>
                    {/* Hero */}
                    <section className="relative isolate flex min-h-[720px] items-center overflow-hidden px-5 pt-32 pb-20 sm:px-8 lg:min-h-[780px] lg:px-10">
                        <div
                            className="absolute inset-0 -z-20 bg-cover bg-center"
                            style={{
                                backgroundImage: "url('/images/cover.jpg')",
                            }}
                        />
                        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#082f49]/95 via-[#0369a1]/85 to-[#0ea5e9]/70" />
                        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_25%,rgba(125,211,252,0.45),transparent_32%),radial-gradient(circle_at_15%_85%,rgba(14,165,233,0.35),transparent_30%)]" />

                        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
                            <div className="max-w-3xl text-center lg:text-left">
                                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
                                    <Sparkles className="h-4 w-4 text-sky-200" />
                                    {t('hero.badge')}
                                </div>

                                <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.03]">
                                    {t('hero.titleLine1')}
                                    <span className="block text-sky-200">
                                        {t('hero.titleLine2')}
                                    </span>
                                </h1>

                                <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-sky-50/90 sm:text-lg sm:leading-8 lg:mx-0">
                                    {t('hero.subtitle')}
                                </p>

                                {!auth.user && (
                                    <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                                        <Link
                                            href={register()}
                                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-extrabold text-sky-700 shadow-xl shadow-sky-950/20 transition hover:-translate-y-1 hover:bg-sky-50"
                                        >
                                            {t('hero.createProfile')}
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href={login()}
                                            className="inline-flex items-center justify-center rounded-2xl border border-white/40 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                                        >
                                            {t('hero.alreadyHaveAccount')}
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Visual card */}
                            <div className="mx-auto hidden w-full max-w-md lg:block">
                                <div className="rounded-[2rem] border border-white/30 bg-white/10 p-3 shadow-2xl shadow-sky-950/30 backdrop-blur-xl">
                                    <img
                                        src="/images/presentation.png"
                                        alt={t('hero.imageAlt')}
                                        className="w-full rounded-2xl shadow-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-1/2 h-20 w-full max-w-7xl -translate-x-1/2 translate-y-1/2 rounded-[50%] bg-white" />
                    </section>

                    {/* Intro */}
                    <section className="mx-auto max-w-7xl px-5 pt-10 pb-10 text-center sm:px-8 lg:px-10">
                        <div className="mx-auto max-w-3xl">
                            <span className="text-sm font-bold tracking-[0.18em] text-sky-600 uppercase">
                                {t('intro.eyebrow')}
                            </span>
                            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                                {t('intro.title')}
                            </h2>
                            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                                {t('intro.subtitle')}
                            </p>
                        </div>
                    </section>

                    {/* Features */}
                    <section className="mx-auto grid max-w-7xl gap-4 px-5 pb-20 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:gap-5 lg:px-10">
                        {features.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.key}
                                    className={`group relative overflow-hidden rounded-3xl border ${feature.borderClass} bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
                                >
                                    <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full bg-sky-50 opacity-0 transition group-hover:opacity-100" />

                                    <div className="relative flex items-start justify-between">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.iconClass} text-white shadow-lg shadow-sky-500/15`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>

                                        {feature.live && (
                                            <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
                                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                                                {t(
                                                    `features.${feature.key}.badge`,
                                                )}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="mt-6 text-lg font-extrabold text-slate-900">
                                        {t(`features.${feature.key}.title`)}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                        {t(
                                            `features.${feature.key}.description`,
                                        )}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    {/* CTA */}
                    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-10 lg:pb-24">
                        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-center shadow-2xl sm:px-10 lg:py-16">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(14,165,233,0.4),transparent_32%),radial-gradient(circle_at_85%_80%,rgba(59,130,246,0.35),transparent_30%)]" />
                            <div className="relative mx-auto max-w-2xl">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-sky-200 ring-1 ring-white/15">
                                    <Heart className="h-5 w-5" />
                                </div>
                                <h2 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl">
                                    {t('cta.title')}
                                </h2>
                                <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-300">
                                    {t('cta.subtitle')}
                                </p>

                                {!auth.user && (
                                    <Link
                                        href={register()}
                                        className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-extrabold text-slate-900 shadow-xl transition hover:-translate-y-1 hover:bg-sky-50"
                                    >
                                        {t('cta.join')}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </section>

                    <div className="mx-auto max-w-3xl px-5 pb-4 sm:px-8">
                        <AdSlot slot="home-footer" />
                    </div>
                </main>

                <footer className="border-t border-slate-100 px-5 py-8 text-center text-sm text-slate-500 sm:px-8">
                    <p>
                        © {currentYear} Unebio.com
                        <span className="mx-2 text-slate-300">•</span>
                        {t('footer.tagline')}
                    </p>
                </footer>
            </div>
        </>
    );
}
