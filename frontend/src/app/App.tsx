import React from 'react';
import { ToastContainer, cssTransition } from 'react-toastify';
import AppRouter from '@router/AppRouter';
import { useThemeStore } from '@stores/useThemeStore';
import './styles/fonts';
import './styles/global.scss';

const toastTransition = cssTransition({
    enter: 'actualite-toast-enter',
    exit: 'actualite-toast-exit',
    collapseDuration: 220,
});

const App = () => {
    const theme = useThemeStore((state) => state.theme);

    return (
        <div className="app">
            <ToastContainer
                position="bottom-right"
                hideProgressBar={true}
                theme={theme}
                autoClose={3000}
                closeOnClick
                pauseOnHover
                draggable={false}
                transition={toastTransition}
                toastClassName="actualite-toast"
            />
            <AppRouter />
        </div>
    );
};

export default App;
