import { useEffect, useState } from 'react';
import { useAuthStore } from '@stores/useAuthStore';

interface EmailConfirmationCooldown {
    secondsLeft: number;
    isCoolingDown: boolean;
}

export const useEmailConfirmationCooldown = (): EmailConfirmationCooldown => {
    const cooldownUntil = useAuthStore((state) => state.emailConfirmationCooldownUntil);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        setNow(Date.now());

        if (!cooldownUntil || cooldownUntil <= Date.now()) {
            return undefined;
        }

        let intervalId: number | undefined;
        intervalId = window.setInterval(() => {
            const current = Date.now();
            setNow(current);
            if (current >= cooldownUntil) {
                window.clearInterval(intervalId);
            }
        }, 1000);

        return () => {
            if (intervalId !== undefined) {
                window.clearInterval(intervalId);
            }
        };
    }, [cooldownUntil]);

    const secondsLeft = cooldownUntil
        ? Math.max(0, Math.ceil((cooldownUntil - now) / 1000))
        : 0;

    return { secondsLeft, isCoolingDown: secondsLeft > 0 };
};
