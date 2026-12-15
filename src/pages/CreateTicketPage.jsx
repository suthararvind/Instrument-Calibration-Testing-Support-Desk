import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

export default function CreateTicketPage() {
    const [form, setForm] = useState({ subject: '', description: '' });
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await api.post('/tickets', form);
            showToast({
                type: 'success',
                title: `Ticket #${res.data.id} created`,
                description: `AI categorized it as ${res.data.category} with ${res.data.priority} priority.`,
            });
            navigate(`/tickets/${res.data.id}`);
        } catch {
            setLoading(false);
            showToast({
                type: 'error',
                title: 'Could not create ticket',
                description: 'Please try again.',
            });
        }
    };

    return (
        <div className="row justify-content-center">
            {loading && <Loader fullScreen text="Creating your ticket..." />}

            <div className="col-md-8">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h4 className="mb-3">New Ticket</h4>

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label">Subject</label>
                                <input className="form-control" name="subject" value={form.subject}
                                    onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Description</label>
                                <textarea className="form-control" rows="5" name="description" value={form.description}
                                    onChange={handleChange} required />
                            </div>
                            <button className="btn btn-primary" disabled={loading}>Submit Ticket</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}