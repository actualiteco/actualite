import React, { FC, useState } from 'react';
import Icon from '@components/shared/Icon/Icon';
import Menu from '@components/shared/Menu/Menu';
import styles from './PostActionsMenu.module.scss';

interface PostActionsMenuProps {
    canDelete: boolean;
    isDeleting: boolean;
    onDelete: () => void;
    onCopyLink: () => void;
}

const PostActionsMenu: FC<PostActionsMenuProps> = ({
    canDelete,
    isDeleting,
    onDelete,
    onCopyLink,
}) => {
    const [isConfirming, setIsConfirming] = useState(false);

    return (
        <Menu
            label="Действия с постом"
            closeOnItemClick={false}
            align="right"
            triggerClassName={styles.trigger}
            onOpenChange={(open) => {
                if (open) {
                    setIsConfirming(false);
                }
            }}
        >
            {(close) => (
                <>
                    <button
                        type="button"
                        role="menuitem"
                        className={styles.item}
                        onClick={() => {
                            onCopyLink();
                            close();
                        }}
                    >
                        <Icon name="link" size={16} />
                        Скопировать ссылку
                    </button>

                    {canDelete && (
                        <button
                            type="button"
                            role="menuitem"
                            className={`${styles.item} ${styles.danger}`}
                            onClick={() => {
                                if (!isConfirming) {
                                    setIsConfirming(true);
                                    return;
                                }
                                onDelete();
                                close();
                            }}
                            disabled={isDeleting}
                        >
                            <Icon name="trash" size={16} />
                            {isConfirming ? 'Точно удалить?' : 'Удалить'}
                        </button>
                    )}
                </>
            )}
        </Menu>
    );
};

export default PostActionsMenu;
