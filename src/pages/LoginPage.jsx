import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import './LoginPage.css';

const features = [
    'AI auto-categorizes and prioritizes every ticket',
    'Live replies and status updates, no refresh needed',
    'AI-drafted answers from your knowledge base',
];

const CheckIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />
    </svg>
);

const BrandMark = () => (
    <span className="auth-brand-mark">
        <span /><span /><span /><span />
    </span>
);

export default function LoginPage() {
    const { user, login } = useAuth();
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/health`).catch(() => { });
    }, []);

    if (user) return <Navigate to="/tickets" replace />;

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const switchMode = (register) => {
        setIsRegister(register);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const url = isRegister ? '/auth/register' : '/auth/login';
            const payload = isRegister ? form : { email: form.email, password: form.password };
            const res = await api.post(url, payload);
            login(res.data); 
        } catch (err) {
            if (!err.response) {
                setError('Cannot reach the server. Please check that the backend is running.');
            } else {
                const data = err.response.data;
                setError(typeof data === 'string' ? data : 'Something went wrong. Please check your details.');
            }
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <aside className="auth-hero">
                <div className="auth-brand">
                    <BrandMark /> Support Desk
                </div>

                <div>
                    <h1>Calibration &amp; testing support, handled faster.</h1>
                    <p>Raise tickets, track resolutions and get AI-assisted replies, all in one place.</p>

                    <ul className="auth-features">
                        {features.map((f) => (
                            <li key={f}><CheckIcon /> <span>{f}</span></li>
                        ))}
                    </ul>
                </div>

                {/*<div className="auth-footer">&copy; 2026 Support Desk</div>*/}
            </aside>

            <main className="auth-form-wrap">
                <div className="auth-card">
                    <div className="auth-brand auth-mobile-brand">
                        <BrandMark /> Support Desk
                    </div>

                    {/*<h2>{isRegister ? 'Create your account' : 'Welcome'}</h2>*/}
                    
                    <div className="auth-tabs">
                        <button type="button" className={!isRegister ? 'active' : ''} onClick={() => switchMode(false)}>
                            Sign in
                        </button>
                        <button type="button" className={isRegister ? 'active' : ''} onClick={() => switchMode(true)}>
                            Register
                        </button>
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        {isRegister && (
                            <div className="auth-field">
                                <label htmlFor="name">Full name</label>
                                <input id="name" name="name" className="auth-input" placeholder="Arvind"
                                    value={form.name} onChange={handleChange} autoComplete="name" required />
                            </div>
                        )}

                        <div className="auth-field">
                            <label htmlFor="email">Email</label>
                            <input id="email" type="email" name="email" className="auth-input" placeholder="support@ympl.com"
                                value={form.email} onChange={handleChange} autoComplete="email" required />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">Password</label>
                            <div className="auth-input-wrap">
                                <input id="password" name="password" className="auth-input"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={form.password} onChange={handleChange}
                                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                                    minLength={isRegister ? 6 : undefined} required />
                                <button type="button" className="auth-toggle-pass"
                                    onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <button className="auth-submit" disabled={loading}>
                            {loading ? <Loader inline size="sm" color="#fff" /> : isRegister ? 'Create account' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}