export const HASHTAG_MIN_LENGTH = 2;
export const HASHTAG_MAX_LENGTH = 50;

const HASHTAG_PATTERN = /^[\p{L}\p{N}_]+$/u;
const NUMERIC_ONLY_PATTERN = /^\p{Nd}+$/u;

export interface ParsedHashtags {
    tags: string[];
    error: string | null;
    isEmpty: boolean;
}

/**
 * Приводит пользовательский ввод к правилам бэкенда:
 * хэштеги разделяются запятыми или пробелами, `#` опционален,
 * регистр не важен, длина 2–50 символов, только буквы/цифры/`_`.
 */
export const parseHashtags = (input: string): ParsedHashtags => {
    const tokens = input
        .split(/[\s,]+/)
        .map((token) => token.trim())
        .filter(Boolean);

    const tags: string[] = [];

    for (const rawToken of tokens) {
        const rawTag = rawToken.replace(/^#+/, '');
        if (!rawTag) {
            continue;
        }

        const tag = rawTag.normalize('NFKC').toLowerCase();
        const length = Array.from(tag).length;

        if (length < HASHTAG_MIN_LENGTH || length > HASHTAG_MAX_LENGTH) {
            return {
                tags: [],
                error: `Хэштег «${rawToken}»: от ${HASHTAG_MIN_LENGTH} до ${HASHTAG_MAX_LENGTH} символов`,
                isEmpty: false,
            };
        }

        if (!HASHTAG_PATTERN.test(tag)) {
            return {
                tags: [],
                error: `Хэштег «${rawToken}»: только буквы, цифры и _`,
                isEmpty: false,
            };
        }

        if (NUMERIC_ONLY_PATTERN.test(tag)) {
            return {
                tags: [],
                error: `Хэштег «${rawToken}»: не может состоять только из цифр`,
                isEmpty: false,
            };
        }

        if (!tags.includes(tag)) {
            tags.push(tag);
        }
    }

    return {
        tags,
        error: null,
        isEmpty: tags.length === 0,
    };
};

export const joinHashtags = (tags: string[]): string => tags.join(',');

export const formatHashtag = (tag: string): string => `#${tag}`;
