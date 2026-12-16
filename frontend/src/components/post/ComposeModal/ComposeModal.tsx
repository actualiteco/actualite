import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from '@components/shared/Modal/Modal';
import PostComposer from '@components/post/PostComposer/PostComposer';
import { RoutePath } from '@router/paths';
import { useComposeStore } from '@stores/useComposeStore';
import styles from './ComposeModal.module.scss';

const ComposeModal = () => {
    const isOpen = useComposeStore((state) => state.isOpen);
    const close = useComposeStore((state) => state.close);
    const publishCreated = useComposeStore((state) => state.publishCreated);
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <Modal open={isOpen} onClose={close} labelledBy="compose-title">
            <div className={styles.content}>
                <h1 id="compose-title" className={styles.title}>
                    Новая запись
                </h1>
                <PostComposer
                    placeholder="Поделитесь мыслью…"
                    submitLabel="Опубликовать"
                    compact
                    onCreated={(post) => {
                        publishCreated(post);
                        close();
                        if (location.pathname !== RoutePath.feed) {
                            navigate(RoutePath.feed);
                        }
                    }}
                />
            </div>
        </Modal>
    );
};

export default ComposeModal;
