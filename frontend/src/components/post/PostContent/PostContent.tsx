import React, { FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HighlightText from '@components/shared/HighlightText/HighlightText';
import { getHashtagSearchPath } from '@router/paths';
import styles from './PostContent.module.scss';

interface PostContentProps {
    content: string;
    postPath: string;
    highlight?: string;
    variant?: 'feed' | 'article';
}

const HASHTAG_SPLIT = /(#[\p{L}\p{N}_]+)/gu;

const PostContent: FC<PostContentProps> = ({
    content,
    postPath,
    highlight,
    variant = 'feed',
}) => {
    const navigate = useNavigate();
    const segments = content.split(HASHTAG_SPLIT);

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest('a')) {
            return;
        }
        // Не уводим со страницы, если пользователь выделяет текст
        if (window.getSelection()?.toString()) {
            return;
        }
        navigate(postPath);
    };

    return (
        <div
            className={`${styles.content} ${variant === 'article' ? styles.article : ''}`}
            onClick={handleClick}
        >
            {segments.map((segment, index) => {
                if (segment.length > 1 && segment.startsWith('#')) {
                    return (
                        <Link
                            key={index}
                            to={getHashtagSearchPath(segment)}
                            className={styles.hashtag}
                            viewTransition
                        >
                            <HighlightText text={segment} query={highlight} />
                        </Link>
                    );
                }

                return (
                    <React.Fragment key={index}>
                        <HighlightText text={segment} query={highlight} />
                    </React.Fragment>
                );
            })}
        </div>
    );
};

export default PostContent;
