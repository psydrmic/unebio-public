export type Remaining = {
    years: number;
    months: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
};

// Temps restant (années, mois, jours, heures, minutes, secondes)
// entre deux instants, calculé en UTC.
export function remaining(now: number, target: number): Remaining {
    if (target <= now) {
        return {
            years: 0,
            months: 0,
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
        };
    }

    const a = new Date(now);
    const b = new Date(target);

    let years = b.getUTCFullYear() - a.getUTCFullYear();
    let months = b.getUTCMonth() - a.getUTCMonth();
    let days = b.getUTCDate() - a.getUTCDate();
    let hours = b.getUTCHours() - a.getUTCHours();
    let minutes = b.getUTCMinutes() - a.getUTCMinutes();
    let seconds = b.getUTCSeconds() - a.getUTCSeconds();

    if (seconds < 0) {
        seconds += 60;
        minutes -= 1;
    }
    if (minutes < 0) {
        minutes += 60;
        hours -= 1;
    }
    if (hours < 0) {
        hours += 24;
        days -= 1;
    }
    if (days < 0) {
        days += new Date(
            Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0),
        ).getUTCDate();
        months -= 1;
    }
    if (months < 0) {
        months += 12;
        years -= 1;
    }

    return { years, months, days, hours, minutes, seconds };
}
