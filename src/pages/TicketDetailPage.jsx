import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useTicketHub from '../hooks/useTicketHub';
import Loader from '../components/Loader';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';

const STATUSES = ['Open', 'InProgress', 'Resolved', 'Closed'];

export default function TicketDetailPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const { showToast } = useToast();
    const isStaff = user.role === 'Agent' || user.role === 'Admin';
    const isAdmin = user.role === 'Admin';

    const [ticket, setTicket] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [aiSuggested, setAiSuggested] = useState(false);
    const [suggesting, setSuggesting] = useState(false);
    const [sending, setSending] = useState(false);
    const [agents, setAgents] = useState([]);
    const [selectedAgent, setSelectedAgent] = useState('');

    const loadTicket = useCallback(async () => {
        try {
            const res = await api.get(`/tickets/${id}`);
            setTicket(res.data);
        } catch {
            setError('Ticket not found, or you do not have access to it.');
        }
    }, [id]);

    useEffect(() => {
        loadTicket();
        if (isAdmin) {
            api.get('/users/agents').then((res) => setAgents(res.data));
        }
    }, [loadTicket, isAdmin]);

    const addComment = (comment) => {
        setTicket((t) => {
            if (!t || t.comments.some((c) => c.id === comment.id)) return t;
            return { ...t, comments: [...t.comments, comment] };
        });
    };

    // Live updates (toast HubProvider khud dikhata hai)
    useTicketHub({
        ticketId: id,
        onComment: (ticketId, comment) => {
            if (Number(ticketId) === Number(id)) addComment(comment);
        },
        onStatusChanged: (ticketId, status) => {
            if (Number(ticketId) === Number(id)) setTicket((t) => (t ? { ...t, status } : t));
        },
    });

    const handleSend = async (e) => {
        e.preventDefault();
        if (!message.trim()) return;

        setSending(true);
        try {
            const res = await api.post(`/tickets/${id}/comments`, {
                message,
                wasAiSuggested: aiSuggested,
            });
            addComment(res.data);
            setMessage('');
            setAiSuggested(false);
        } catch {
            showToast({ type: 'error', title: 'Reply not sent', description: 'Please try again.' });
        } finally {
            setSending(false);
        }
    };

    const handleSuggest = async () => {
        setSuggesting(true);
        try {
            const res = await api.post(`/tickets/${id}/suggest-reply`);
            setMessage(res.data.suggestedReply);
            setAiSuggested(true);
        } catch {
            showToast({
                type: 'error',
                title: 'AI reply unavailable',
                description: 'You can write the reply manually.',
            });
        } finally {
            setSuggesting(false);
        }
    };

    const handleStatusChange = async (e) => {
        const status = e.target.value;
        try {
            await api.put(`/tickets/${id}/status`, { status });
            setTicket((t) => ({ ...t, status }));
        } catch {
            showToast({ type: 'error', title: 'Could not update status', description: 'Please try again.' });
        }
    };

    const handleAssign = async () => {
        if (!selectedAgent) return;
        try {
            await api.put(`/tickets/${id}/assign`, { agentId: Number(selectedAgent) });
            const agent = agents.find((a) => a.id === Number(selectedAgent));
            showToast({
                type: 'success',
                title: 'Ticket assigned',
                description: `Assigned to ${agent?.name}.`,
            });
            loadTicket();
        } catch {
            showToast({ type: 'error', title: 'Could not assign ticket', description: 'Please try again.' });
        }
    };

    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!ticket) return <Loader />;

    return (
        <>
            <Link to="/tickets" className="btn btn-link p-0 mb-3">&larr; Back to tickets</Link>

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <div className="d-flex justify-content-between flex-wrap gap-2">
                        <h4>#{ticket.id} {ticket.subject}</h4>
                        <div className="d-flex gap-2 align-items-start">
                            <CategoryBadge value={ticket.category} />
                            <PriorityBadge value={ticket.priority} />
                            <StatusBadge value={ticket.status} />
                        </div>
                    </div>

                    <p className="text-muted small mb-2">
                        Customer: {ticket.createdByName} | Agent: {ticket.assignedToName || 'Not assigned'} |{' '}
                        {new Date(ticket.createdAt).toLocaleString()}
                    </p>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{ticket.description}</p>

                    {isStaff && (
                        <div className="border-top pt-3 d-flex flex-wrap gap-4">
                            <div>
                                <label className="form-label small mb-1">Change status</label>
                                <select className="form-select form-select-sm" value={ticket.status}
                                    onChange={handleStatusChange}>
                                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>

                            {isAdmin && (
                                <div>
                                    <label className="form-label small mb-1">Assign agent</label>
                                    <div className="d-flex gap-2">
                                        <select className="form-select form-select-sm" value={selectedAgent}
                                            onChange={(e) => setSelectedAgent(e.target.value)}>
                                            <option value="">Select agent</option>
                                            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                                        </select>
                                        <button className="btn btn-sm btn-outline-primary" onClick={handleAssign}>
                                            Assign
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <h5>Conversation</h5>
            <div className="mb-3">
                {ticket.comments.length === 0 && <p className="text-muted">No replies yet.</p>}

                {ticket.comments.map((c) => (
                    <div key={c.id}
                        className={`p-3 mb-2 rounded border ${c.userRole === 'Customer' ? 'bg-white' : 'bg-primary-subtle'}`}>
                        <div className="d-flex justify-content-between small text-muted mb-1">
                            <span>
                                <strong>{c.userName}</strong> ({c.userRole})
                                {c.wasAiSuggested && <span className="badge text-bg-warning ms-2">AI-assisted</span>}
                            </span>
                            <span>{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{c.message}</div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSend}>
                <textarea className="form-control mb-2" rows="3" placeholder="Write  reply..."
                    value={message} onChange={(e) => setMessage(e.target.value)} />
                <div className="d-flex gap-2">
                    <button className="btn btn-primary d-flex justify-content-center align-items-center"
                        style={{ minWidth: 80 }} disabled={sending}>
                        {sending ? <Loader inline size="sm" color="#fff" /> : 'Send'}
                    </button>

                    {isStaff && (
                        <button type="button" className="btn btn-outline-warning d-flex align-items-center justify-content-center"
                            style={{ minWidth: 170 }} onClick={handleSuggest} disabled={suggesting}>
                            {suggesting ? <Loader inline size="sm" /> : 'Suggest reply with AI'}
                        </button>
                    )}
                </div>
            </form>
        </>
    );
}