import { useEffect, useRef } from 'react';
import { useHub } from '../context/HubContext';

export default function useTicketHub({ ticketId, onComment, onStatusChanged, onAssigned } = {}) {
    const { subscribe, joinTicket, leaveTicket } = useHub();

    const handlers = useRef({});
    useEffect(() => {
        handlers.current = { onComment, onStatusChanged, onAssigned };
    });

    // Events sunna
    useEffect(() => {
        const unsubscribe = [
            subscribe('ReceiveComment', (...a) => handlers.current.onComment?.(...a)),
            subscribe('TicketStatusChanged', (...a) => handlers.current.onStatusChanged?.(...a)),
            subscribe('TicketAssigned', (...a) => handlers.current.onAssigned?.(...a)),
        ];
        return () => unsubscribe.forEach((fn) => fn());
    }, [subscribe]);

    // Ticket detail page pe us ticket ke room mein join karna
    useEffect(() => {
        if (!ticketId) return;
        joinTicket(ticketId);
        return () => leaveTicket(ticketId);
    }, [ticketId, joinTicket, leaveTicket]);
}