import { useTranslation } from 'react-i18next';

export default function YouTubeEmbed({ videoId }: { videoId: string }) {
    const { t } = useTranslation('common');

    return (
        <div
            className="bg-muted overflow-hidden rounded-lg"
            style={{ aspectRatio: '16 / 9' }}
        >
            <iframe
                src={`https://www.youtube.com/embed/${videoId}`}
                title={t('youtubeEmbed.title')}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                className="h-full w-full"
            />
        </div>
    );
}
