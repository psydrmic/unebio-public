function hostnameOf(url: string): string {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
}

export default function LinkPreviewCard({
    url,
    title,
    description,
    image,
}: {
    url: string;
    title: string | null;
    description: string | null;
    image: string | null;
}) {
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="border-sidebar-border/70 dark:border-sidebar-border block overflow-hidden rounded-lg border transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
        >
            {image && (
                <img
                    src={image}
                    alt=""
                    className="bg-muted block h-48 w-full max-w-full object-cover"
                />
            )}
            <div className="space-y-0.5 p-3">
                <p className="text-muted-foreground truncate text-xs uppercase">
                    {hostnameOf(url)}
                </p>
                {title && (
                    <p className="line-clamp-2 text-sm font-medium">{title}</p>
                )}
                {description && (
                    <p className="text-muted-foreground line-clamp-2 text-xs">
                        {description}
                    </p>
                )}
            </div>
        </a>
    );
}
