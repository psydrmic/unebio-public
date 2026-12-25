import { useEffect, useState } from 'react';

type Donnees = { total: number; date: string; ips?: { ip: string; date: string }[] };

export default function IpBannies() {
    const [d, setD] = useState<Donnees | null>(null);

    useEffect(() => {
        fetch('/storage/securite/ip_bannies.json', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then(setD)
            .catch(() => setD(null));
    }, []);

    if (!d) {
        return null;
    }

    return (
        <section className="rounded-lg border p-4">
            <h2 className="text-lg font-semibold">Sécurité du serveur</h2>
            <p className="mt-2 text-3xl font-bold tabular-nums">{d.total}</p>
            <p className="text-muted-foreground text-sm">
                adresses IP bloquées depuis le début du suivi (mise à jour : {d.date})
            </p>
        <ul className="mt-3 max-h-64 overflow-y-auto font-mono text-sm">
                {d.ips?.map((b) => (
                    <li key={b.ip}>{b.date} : {b.ip}</li>
                ))}
            </ul>
        </section>
    );
}
