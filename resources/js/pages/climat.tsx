import Top100Medicaments from "../components/Top100Medicaments";
import ObservatoirePopulationsLanguesPauvrete from "../components/ObservatoirePopulationsLanguesPauvrete";
import ReferencesObservatoire from "../components/ReferencesObservatoire";
import { lazy, Suspense } from "react";
const ObservatoireMondial = lazy(() => import("@/components/ObservatoireMondial"));
import PopulationMondiale from "../components/climat/PopulationMondiale";
import GuerresConflits from "../components/climat/GuerresConflits";
import CpomIceTables from '@/components/CpomIceTables';
import { useEffect, useState } from 'react';
import IpBannies from '@/components/climat/ip-bannies';
import WorldEconomy from '@/components/climat/world-economy';
import Biodiversity from '@/components/climat/biodiversity';
import EnergyImbalance, { type DonneesEei } from '@/components/climat/energy-imbalance';
import Co2RiskThreshold, { type DonneesCo2 } from '@/components/climat/co2-risk-threshold';
import EtatPlanete from '@/components/climat/planet-state';
import Nino34Plume, { type Plume } from '@/components/climat/nino34-plume';
import GhgEmissions from '@/components/climat/ghg-emissions';
import ExtremeHeat from '@/components/climat/extreme-heat';
import OilDependence from '@/components/climat/oil-dependence';
import Pollution from '@/components/climat/pollution';
import ExtraImages from '@/components/climat/extra-images';
import Cryosphere from '@/components/climat/cryosphere';
import FreshWater from '@/components/climat/fresh-water';
import DataCenters from '@/components/climat/data-centers';
import ReserveCountdowns from '@/components/climat/reserve-countdowns';
import MineralResources from '@/components/climat/mineral-resources';
import OceanDecades from '@/components/climat/ocean-decades';
import AnnualAveragesTable from '@/components/climat/annual-averages-table';
import CountdownDisclaimer from '@/components/climat/countdown-disclaimer';
import OilDaysLeft from '@/components/climat/oil-days-left';
import OilRystadHistory from '@/components/climat/oil-rystad-history';
import OilRystadTable from '@/components/climat/oil-rystad-table';
import OilDiscoveries from '@/components/climat/oil-discoveries';
import OilCountdownRystad from '@/components/climat/oil-countdown-rystad';
import OilCountdown from '@/components/climat/oil-countdown';
import OilCountdown2P from '@/components/climat/oil-countdown-2p';
import EnergyCharts from '@/components/climat/energy-charts';
import OilConsumption from '@/components/climat/oil-consumption';
import { useTranslation } from 'react-i18next';
import AnomalyCalendar from '@/components/climat/anomaly-calendar';
import AnomalyIndicator from '@/components/climat/anomaly-indicator';
import YearToDateAnomaly from '@/components/climat/year-to-date-anomaly';
import ImageGallery from '@/components/climat/image-gallery';
import MethodologySection from '@/components/climat/methodology-section';
import MovingAveragesGrid from '@/components/climat/moving-averages-grid';
import SeaIceSection from '@/components/climat/sea-ice';
import PlasticPollution from '@/components/climat/plastic-pollution';
import LivingPlanetReport from '@/components/climat/living-planet-report';
import SeaLevelSection from '@/components/climat/sea-level';
import ForestAreaSection from '@/components/climat/forest-area';
import Co2AnnualAnalysis from '@/components/climat/co2-annual-analysis';
import GreenhouseGases from '@/components/climat/greenhouse-gases';
import MultiYearAverages from '@/components/climat/multi-year-averages';
import Nino34Card from '@/components/climat/nino34-card';
import OilPricesChart from '@/components/climat/oil-prices-chart';
import OilReserves from '@/components/climat/oil-reserves';
import RankingTables from '@/components/climat/ranking-tables';
import RecordsSection from '@/components/climat/records-section';
import type { ClimatData, ClimatImage } from '@/components/climat/types';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import SeoHead from '@/components/seo-head';
import TableOfContents from '@/components/climat/table-of-contents';

const TOC_IDS = [
    'anomalie',
    'moyennes-mobiles',
    'moyennes-annees',
    'classements',
    'calendrier',
    'records',
    'moyennes-annuelles',
    'desequilibre-energetique',
    'images',
    'methodologie',
    'population-mondiale',
    'emissions-ges',
    'chaleur-extreme',
    'nino34',
    'nino34-tendance',
    'oceans-decennies',
    'gaz',
    'co2-annuel',
    'forets',
    'niveau-mer',
    'banquise',
    'glaces',
    'planete-vivante',
    'biodiversite',
    'etat-planete',
    'seuil-co2',
    'plastique',
    'compteur-rystad',
    'jours-restants',
    'compteur-2p',
    'reserves-rystad',
    'historique-rystad',
    'compteur-opep',
    'reserves-opep',
    'consommation',
    'decouvertes',
    'energie',
    'prix-petrole',
    'dependance-petrole',
    'ressources-minerales',
    'economie-ressources',
    'durees-reserves',
    'centres-donnees',
    'eau-douce',
    'cryosphere',
    'graphiques-complementaires',
    'pollution',
    'guerres',
    'observatoire',
    'securite',
    'populations-langues-pauvrete',
    'top-100-medicaments',
    'references',
];
type Securite = {
    total: number;
    bannies: number;
    recentes: { date: string; ip: string; path: string }[];
    top_ips: { ip: string; total: number }[];
};

function SectionSecurite() {
    const [data, setData] = useState<Securite | null>(null);

    useEffect(() => {
        fetch('/donnees-securite')
            .then((r) => r.json())
            .then(setData)
            .catch(() => setData(null));
    }, []);

    if (!data) return null;

    return (
        <section className="mt-10">
            <h2 className="text-xl font-semibold">Sécurité — tentatives de piratage</h2>
            <p className="mt-2">
                {data.total} tentatives enregistrées · {data.bannies} adresses IP bannies
            </p>

            <h3 className="mt-4 font-medium">IP les plus actives</h3>
            <ul className="list-disc pl-6">
                {data.top_ips.map((r) => (
                    <li key={r.ip}>{r.ip} : {r.total} tentatives</li>
                ))}
            </ul>

            <h3 className="mt-4 font-medium">Dernières tentatives</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr>
                            <th className="pr-4">Date</th>
                            <th className="pr-4">IP</th>
                            <th>Chemin visé</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.recentes.map((a, i) => (
                            <tr key={i}>
                                <td className="pr-4">{new Date(a.date).toLocaleString('fr-CA')}</td>
                                <td className="pr-4">{a.ip}</td>
                                <td>{a.path}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
export default function Climat({
    images,
    lastUpdatedLabel,
    data,
    csvAvailable,
}: {
    images: ClimatImage[];
    lastUpdatedLabel: string | null;
    data: ClimatData | null;
    csvAvailable: boolean;
}) {
    const { t } = useTranslation('climat');

    return (
        <>
            <SeoHead title={t('headTitle')} description={t('description')} />

            <div className="mx-auto w-full max-w-5xl min-w-0 px-4 py-6 sm:py-12">
                <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="mb-1 text-xl font-bold sm:text-2xl">
                            {t('title')}
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            {lastUpdatedLabel
                                ? t('lastUpdated', { date: lastUpdatedLabel })
                                : t('noData')}
                        </p>
                    </div>

                    {csvAvailable && (
                        <div className="sm:text-right">
                            <Button asChild className="w-full sm:w-auto">
                                <a href="/climat/telechargement/donnees.csv">
                                    {t('downloads.csvButton')}
                                </a>
                            </Button>
                            <p className="text-muted-foreground mt-1 max-w-56 text-xs sm:ml-auto">
                                {t('downloads.limitNote')}
                            </p>
                        </div>
                    )}
                </div>

                <TableOfContents ids={TOC_IDS} />

                {!data && images.length === 0 ? (
                    <p className="text-muted-foreground">{t('empty')}</p>
                ) : (
                    <div className="space-y-8 sm:space-y-12">
                        {data && (
                            <>
                                <div id="anomalie" className="scroll-mt-4 empty:hidden">
                                    <AnomalyIndicator
                                    lastRecord={data.lastRecord}
                                />
                                </div>

                                <YearToDateAnomaly
                                    yearToDate={data.yearToDate ?? null}
                                />

                                <div id="moyennes-mobiles" className="scroll-mt-4 empty:hidden">
                                    <MovingAveragesGrid
                                    movingAverages={data.movingAverages}
                                />
                                </div>

                                <div id="moyennes-annees" className="scroll-mt-4 empty:hidden">
                                    <MultiYearAverages
                                    averages={data.multiYearAverages ?? []}
                                />
                                </div>

                                <div id="classements" className="scroll-mt-4 empty:hidden">
                                    <RankingTables
                                    hottestDays={data.hottestDays25 ?? []}
                                    recentMonths={
                                        data.recentMonthlyAverages ?? []
                                    }
                                />
                                </div>

                                <Separator />

                                <div id="calendrier" className="scroll-mt-4 empty:hidden">
                                    <AnomalyCalendar
                                    dailyRecent={data.dailyRecent}
                                    monthly={data.monthly}
                                />
                                </div>

                                <Separator />

                                <div id="records" className="scroll-mt-4 empty:hidden">
                                    <RecordsSection records={data.records} />
                                </div>

                                <div id="moyennes-annuelles" className="scroll-mt-4 empty:hidden">
                                    <AnnualAveragesTable years={data.yearlyAverages} />
                                </div>
<div id="desequilibre-energetique" className="scroll-mt-4 empty:hidden"><EnergyImbalance donnees={data as unknown as DonneesEei} /></div>

                                <Separator />

                                {images.length > 0 && (
                                    <div id="images" className="scroll-mt-4 empty:hidden">
                                        <ImageGallery images={images} />
                                    </div>
                                )}

                                {data && (
                                    <>
                                        <Separator />
                                        <div id="methodologie" className="scroll-mt-4 empty:hidden">
                                            <MethodologySection
                                            methodology={data.methodology}
                                            source={data.source}
                                        />
                                        </div>
<div id="population-mondiale" className="scroll-mt-4"><PopulationMondiale /></div>
<Separator />

<div id="emissions-ges" className="scroll-mt-4"><GhgEmissions /></div>
<div id="chaleur-extreme" className="scroll-mt-4"><ExtremeHeat /></div>
                                    </>
                                )}
                                <div id="nino34" className="scroll-mt-4 empty:hidden">
                                    <Nino34Card nino34={data.nino34 ?? null} />
                                </div>
<div id="nino34-tendance" className="scroll-mt-4 empty:hidden"><Nino34Plume plume={(data as unknown as { nino34Plume?: Plume }).nino34Plume ?? null} /></div>

                                <div id="oceans-decennies" className="scroll-mt-4 empty:hidden">
                                    <OceanDecades />
                                </div>

                                <div id="gaz" className="scroll-mt-4 empty:hidden">
                                    <GreenhouseGases
                                    gases={data.greenhouseGases ?? []}
                                />
                                </div>

                                <div id="co2-annuel" className="scroll-mt-4 empty:hidden">
                                    <Co2AnnualAnalysis
                                    analysis={data.co2Annual ?? null}
                                />
                                </div>

                                <div id="forets" className="scroll-mt-4 empty:hidden">
                                    <ForestAreaSection
                                    forest={data.forestArea ?? null}
                                />
                                </div>

                                <div id="niveau-mer" className="scroll-mt-4 empty:hidden">
                                    <SeaLevelSection
                                    seaLevel={data.seaLevel ?? null}
                                />
                                </div>

                                <div id="banquise" className="scroll-mt-4 empty:hidden">
                                    <SeaIceSection seaIce={data.seaIce ?? null} />
                                </div>
<section className="mt-10" id="glaces">
    <h2 className="text-2xl font-bold mb-4">
        Glaces de mer — Données satellitaires CPOM
    </h2>

    <p className="mb-6 text-gray-600">
        Suivi de la masse, de l'épaisseur et du volume de la glace de mer
        dans les différents bassins de l'Arctique et les régions connexes.
    </p>

    <CpomIceTables />
</section>
                                <div id="planete-vivante" className="scroll-mt-4 empty:hidden">
                                    <LivingPlanetReport />
                                </div>
<div id="biodiversite" className="scroll-mt-4"><Biodiversity /></div>
<div id="etat-planete" className="scroll-mt-4"><EtatPlanete /></div>
<div id="seuil-co2" className="scroll-mt-4"><Co2RiskThreshold donnees={data as unknown as DonneesCo2} /></div>

                                <div id="plastique" className="scroll-mt-4 empty:hidden">
                                    <PlasticPollution />
                                </div>
                            </>
                        )}
                        <div id="compteur-rystad" className="scroll-mt-4 empty:hidden">
                            <OilCountdownRystad />
                        </div>
                        <CountdownDisclaimer />
                        <div id="jours-restants" className="scroll-mt-4 empty:hidden">
                            <OilDaysLeft />
                        </div>

                        <div id="compteur-2p" className="scroll-mt-4 empty:hidden">
                            <OilCountdown2P />
                        </div>

                        <CountdownDisclaimer />
                        <div id="reserves-rystad" className="scroll-mt-4 empty:hidden">
                            <OilRystadTable />
                        </div>
                        <div id="historique-rystad" className="scroll-mt-4 empty:hidden">
                            <OilRystadHistory />
                        </div>
                        <Separator />

                        <div id="compteur-opep" className="scroll-mt-4 empty:hidden">
                            <OilCountdown />
                        </div>
                        <CountdownDisclaimer />
                        <Separator />
                        <div id="reserves-opep" className="scroll-mt-4 empty:hidden">
                            <OilReserves />
                        </div>

                        <Separator />
                        <div id="consommation" className="scroll-mt-4 empty:hidden">
                            <OilConsumption />
                        </div>

                        <Separator />
                        <div id="decouvertes" className="scroll-mt-4 empty:hidden">
                            <OilDiscoveries />
                        </div>

                        <Separator />

                        <div id="energie" className="scroll-mt-4 empty:hidden">
                            <EnergyCharts />
                        </div>

                        <Separator />

                        <div id="prix-petrole" className="scroll-mt-4 empty:hidden">
                            <OilPricesChart prices={data?.oilPrices ?? null} />
                        </div>
<div id="dependance-petrole" className="scroll-mt-4"><OilDependence /></div>
<div id="ressources-minerales" className="scroll-mt-4"><MineralResources /></div>
<div id="economie-ressources" className="scroll-mt-4"><WorldEconomy /></div>
<div id="durees-reserves" className="scroll-mt-4"><ReserveCountdowns /></div>
<div id="centres-donnees" className="scroll-mt-4"><DataCenters /></div>
<div id="eau-douce" className="scroll-mt-4"><FreshWater /></div>
<div id="cryosphere" className="scroll-mt-4"><Cryosphere /></div>
<div id="graphiques-complementaires" className="scroll-mt-4"><ExtraImages /></div>
<div id="pollution" className="scroll-mt-4"><Pollution /></div>
<div id="guerres" className="scroll-mt-4"><GuerresConflits /></div>
<section id="observatoire" className="scroll-mt-4">
  <Suspense fallback={<p>Chargement de l’observatoire…</p>}>
    <ObservatoireMondial />
  </Suspense>
</section>
<div id="populations-langues-pauvrete" className="scroll-mt-4"><ObservatoirePopulationsLanguesPauvrete /></div>
<div id="top-100-medicaments" className="scroll-mt-4"><Top100Medicaments /></div>
<div id="references" className="scroll-mt-4"><ReferencesObservatoire /></div>
<div id="securite" className="scroll-mt-4 space-y-8">
    <IpBannies />
    <SectionSecurite />
</div>
                        <Separator />
                    </div>
                )}
            </div>
        </>
    );
}
