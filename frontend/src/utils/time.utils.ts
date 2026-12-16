const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

export const formatRelativeTime = (
    iso: string,
    now: number = Date.now(),
): string => {
    const timestamp = Date.parse(iso);

    if (Number.isNaN(timestamp)) {
        return '';
    }

    const diff = Math.max(0, now - timestamp);

    if (diff < MINUTE) {
        return 'только что';
    }

    if (diff < HOUR) {
        return `${Math.floor(diff / MINUTE)} мин назад`;
    }

    if (diff < DAY) {
        return `${Math.floor(diff / HOUR)} ч назад`;
    }

    if (diff < WEEK) {
        return `${Math.floor(diff / DAY)} дн назад`;
    }

    return new Date(timestamp).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

const startOfDay = (date: Date): number =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Заголовок дня для ленты/уведомлений: «Сегодня», «Вчера», «17 декабря» */
export const formatDayLabel = (iso?: string, now: Date = new Date()): string => {
    if (!iso) {
        return '';
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / DAY);

    if (diffDays === 0) {
        return 'Сегодня';
    }

    if (diffDays === 1) {
        return 'Вчера';
    }

    return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
    });
};

export const formatFullDate = (iso?: string): string => {
    if (!iso) {
        return '';
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
};

/** Дата выпуска для колонтитула: «ЧЕТВЕРГ, 17 ДЕКАБРЯ» */
export const formatIssueDate = (date: Date = new Date()): string =>
    date
        .toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        })
        .toUpperCase();
