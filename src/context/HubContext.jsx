//manage the signalR connection and provide context to the app
//(1) toast dikhana, (2) jo page us event mein interested hai use batana.



import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const HubContext = createContext(null);

const truncate = (text, max = 80) => (text.length > max ? `${text.slice(0, max)}...` : text);
const humanize = (status) => status.replace(/([a-z])([A-Z])/g, '$1 $2'); // InProgress -> In Progress

export function HubProvider({ children }) {
    const { user } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const isLoggedIn = !!user;

    const connectionRef = useRef(null);
    const joinedRef = useRef(new Set());
    const listenersRef = useRef({});

    const latest = useRef({});
    useEffect(() => {
        latest.current = { user, showToast, navigate };
    });

    useEffect(() => {
        if (!isLoggedIn) return;

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${import.meta.env.VITE_API_URL}/hubs/tickets`, {
                accessTokenFactory: () => localStorage.getItem('token'),
            })
            //.withAutomaticReconnect()

            .withAutomaticReconnect({
                nextRetryDelayInMilliseconds: (ctx) => Math.min(2000 * (ctx.previousRetryCount + 1), 15000),
            })

            .build();

        connectionRef.current = connection;
        let stopped = false;

        const emit = (event, ...args) => listenersRef.current[event]?.forEach((fn) => fn(...args));

        const rejoinAll = () =>
            Promise.all(
                [...joinedRef.current].map((id) => connection.invoke('JoinTicket', id).catch(() => { }))
            );

        const viewTicket = (ticketId) => ({
            label: 'View ticket',
            onClick: () => latest.current.navigate(`/tickets/${ticketId}`),
        });

        connection.on('ReceiveComment', (ticketId, comment) => {
            emit('ReceiveComment', ticketId, comment);

            if (comment.userId === latest.current.user?.id) return;

            latest.current.showToast({
                type: 'info',
                title: `New reply on ticket #${ticketId}`,
                description: `${comment.userName}: ${truncate(comment.message)}`,
                actions: [viewTicket(ticketId), { label: 'Dismiss' }],
            });
        });

        connection.on('TicketStatusChanged', (ticketId, status) => {
            emit('TicketStatusChanged', ticketId, status);

            latest.current.showToast({
                type: 'success',
                title: `Ticket #${ticketId} updated`,
                description: `Status changed to ${humanize(status)}.`,
                actions: [viewTicket(ticketId), { label: 'Dismiss' }],
            });
        });

        connection.on('TicketAssigned', (ticketId, subject) => {
            emit('TicketAssigned', ticketId, subject);

            latest.current.showToast({
                type: 'info',
                title: 'New ticket assigned to you',
                description: `#${ticketId} ${subject}`,
                actions: [viewTicket(ticketId), { label: 'Dismiss' }],
            });
        });

        connection.onreconnected(rejoinAll);

        //connection
        //    .start()
        //    .then(rejoinAll)
        //    .catch((err) => {
        //        if (!stopped) console.error('SignalR error:', err);
        //    });

        const startWithRetry = async () => {
            while (!stopped) {
                try {
                    await connection.start();
                    await rejoinAll();
                    return;
                } catch (err) {
                    if (stopped) return;
                    console.warn('SignalR start failed, retrying in 5s...', err);
                    await new Promise((resolve) => setTimeout(resolve, 5000));
                }
            }
        };
        startWithRetry();

        return () => {
            stopped = true;
            if (connectionRef.current === connection) connectionRef.current = null;
            connection.stop();
        };
    }, [isLoggedIn]);

    const subscribe = useCallback((event, handler) => {
        const set = (listenersRef.current[event] ||= new Set());
        set.add(handler);
        return () => set.delete(handler);
    }, []);

    const joinTicket = useCallback((ticketId) => {
        const id = Number(ticketId);
        joinedRef.current.add(id);

        const c = connectionRef.current;
        if (c && c.state === signalR.HubConnectionState.Connected) {
            c.invoke('JoinTicket', id).catch((e) => console.error(e));
        }
    }, []);

    const leaveTicket = useCallback((ticketId) => {
        const id = Number(ticketId);
        joinedRef.current.delete(id);

        const c = connectionRef.current;
        if (c && c.state === signalR.HubConnectionState.Connected) {
            c.invoke('LeaveTicket', id).catch(() => { });
        }
    }, []);

    const value = useMemo(() => ({ subscribe, joinTicket, leaveTicket }), [subscribe, joinTicket, leaveTicket]);

    return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}

export const useHub = () => useContext(HubContext);