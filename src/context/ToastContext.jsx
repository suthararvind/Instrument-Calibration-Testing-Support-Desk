import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import './ToastContext.css';

const ToastContext = createContext(null);

const Svg = ({ size = 22, children }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {children}
    </svg>
);

const icons = {
    success: (
        <Svg><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></Svg>
    ),
    info: (
        <Svg><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></Svg>
    ),
    warning: (
        <Svg>
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <path d="M12 9v4" /><path d="M12 17h.01" />
        </Svg>
    ),
    error: (
        <Svg><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></Svg>
    ),
};

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    const removeToast = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
    }, []);

    // showToast({ type, title, description, actions: [{ label, onClick }], duration })
    const showToast = useCallback(
        ({ type = 'success', title, description, actions = [], duration = 6000 }) => {
            const id = ++idRef.current;
            // max 4 ek saath
            setToasts((list) => [{ id, type, title, description, actions }, ...list].slice(0, 4));
            if (duration) setTimeout(() => removeToast(id), duration);
            return id;
        },
        [removeToast]
    );

    const value = useMemo(() => ({ showToast, removeToast }), [showToast, removeToast]);

    return (
        <ToastContext.Provider value={value}>
            {children}

            <div className="toast-stack" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`app-toast app-toast-${t.type}`} role="status">
                        <span className="app-toast-icon">{icons[t.type]}</span>

                        <div className="app-toast-body">
                            <div className="app-toast-title">{t.title}</div>
                            {t.description && <div className="app-toast-desc">{t.description}</div>}

                            {t.actions.length > 0 && (
                                <div className="app-toast-actions">
                                    {t.actions.map((a) => (
                                        <button
                                            key={a.label}
                                            type="button"
                                            onClick={() => {
                                                a.onClick?.();
                                                removeToast(t.id);
                                            }}
                                        >
                                            {a.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button className="app-toast-close" aria-label="Close" onClick={() => removeToast(t.id)}>
                            <Svg size={18}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);