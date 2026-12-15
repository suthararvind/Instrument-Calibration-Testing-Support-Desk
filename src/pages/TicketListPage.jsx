import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useTicketHub from '../hooks/useTicketHub';
import Loader from '../components/Loader';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';

const titles = {
    Customer: 'My Tickets',
    Agent: 'Assigned to Me',
    Admin: 'All Tickets',
};

export default function TicketListPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadTickets = useCallback(async () => {
        
        const res = await api.get('/tickets');
        setTickets(res.data);
        setLoading(false);
    }, []);

    useEffect(() => {
        loadTickets();
    }, [loadTickets]);

    // Live: naya ticket assign hua ya status badla toh list refresh
    useTicketHub({ onAssigned: loadTickets, onStatusChanged: loadTickets });

    if (loading) return <Loader />;

    return (
        <>
            <h4 className="mb-3">{titles[user.role]}</h4>

            {tickets.length === 0 ? (
                <div className="alert alert-info">No tickets yet.</div>
            ) : (
                <div className="table-responsive">
                        <table className="table table-hover bg-white shadow-sm tickets-table">
                        <thead className="table-light">
                            <tr>
                                <th>#</th>
                                <th style={{ fontWeight: 500 }}>Subject</th>
                                <th style={{ fontWeight: 500 }}>Category</th>
                                <th style={{ fontWeight: 500 }}>Priority</th>
                                <th style={{ fontWeight: 500 }}>Status</th>
                                <th style={{ fontWeight: 500 }}>Customer</th>
                                <th style={{ fontWeight: 500 }}>Agent</th>
                                <th style={{ fontWeight: 500 }}>Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.map((t) => (
                                <tr key={t.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/tickets/${t.id}`)}>
                                    <td>{t.id}</td>
                                    <td>{t.subject}</td>
                                    <td><CategoryBadge value={t.category} /></td>
                                    <td><PriorityBadge value={t.priority} /></td>
                                    <td><StatusBadge value={t.status} /></td>
                                    <td>{t.createdByName}</td>
                                    <td>{t.assignedToName || '-'}</td>
                                    <td>{new Date(t.createdAt).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}