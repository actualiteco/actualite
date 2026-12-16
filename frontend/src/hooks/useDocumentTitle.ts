import { useEffect } from 'react';

const BASE_TITLE = 'actualite';

/**
 * Заголовок вкладки для текущей страницы.
 * При размонтировании страницы возвращается базовый заголовок.
 */
export const useDocumentTitle = (title?: string | null) => {
    useEffect(() => {
        if (!title) {
            return undefined;
        }

        document.title = `${title} — ${BASE_TITLE}`;

        return () => {
            document.title = BASE_TITLE;
        };
    }, [title]);
};
