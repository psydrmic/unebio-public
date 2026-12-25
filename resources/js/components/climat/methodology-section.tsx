import { Trans, useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import type { ClimatData } from './types';

export default function MethodologySection({
    methodology,
    source,
}: {
    methodology: ClimatData['methodology'];
    source: ClimatData['source'];
}) {
    const { t } = useTranslation('climat');
    const example = methodology.example;

    return (
        <section>
            <h2 className="mb-1 text-lg font-semibold">
                {t('methodology.title')}
            </h2>
            <p className="text-muted-foreground mb-4 text-sm">
                {t('methodology.subtitle')}
            </p>

            <div className="space-y-4 text-sm leading-relaxed">
                <p>{t('methodology.paragraphSource')}</p>
                <p>
                    <Trans
                        t={t}
                        i18nKey="methodology.paragraphBaselines"
                        values={{
                            original: methodology.originalBaseline,
                            displayed: methodology.displayedBaseline,
                        }}
                        components={{ strong: <strong /> }}
                    />
                </p>
                <p>{t('methodology.paragraphOffset')}</p>

                <Card className="bg-muted/40">
                    <CardContent className="space-y-2 overflow-x-auto px-4 font-mono text-xs whitespace-pre-wrap sm:px-6 sm:text-sm">
                        <p>{methodology.formula}</p>
                        <p className="text-muted-foreground">
                            {t('methodology.constants', {
                                annual: methodology.offsetAnnualMean.toFixed(2),
                                sin: methodology.offsetSinAmplitude.toFixed(2),
                                cos: methodology.offsetCosAmplitude.toFixed(2),
                            })}
                        </p>
                    </CardContent>
                </Card>

                <p>
                    <Trans
                        t={t}
                        i18nKey="methodology.example"
                        values={{
                            date: example.dateLabel,
                            dayOfYear: example.dayOfYear,
                            ano9120: `${example.anomaly9120 >= 0 ? '+' : ''}${example.anomaly9120.toFixed(3)}`,
                            offset: `${example.offset >= 0 ? '+' : ''}${example.offset.toFixed(4)}`,
                            result: `${example.anomaly18501900 >= 0 ? '+' : ''}${example.anomaly18501900.toFixed(3)}`,
                        }}
                        components={{ code: <code className="font-mono" /> }}
                    />
                </p>

                <p>{t('methodology.paragraphLeapYear')}</p>
                <p>{t('methodology.paragraphLag')}</p>

                <p>
                    {t('methodology.paragraphSourceLink')}{' '}
                    <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-primary underline underline-offset-4"
                    >
                        {source.url}
                    </a>
                </p>
            </div>
        </section>
    );
}
