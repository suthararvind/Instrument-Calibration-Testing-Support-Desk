import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-dark bg-dark mb-4">
            <div className="container">
                <Link to="/tickets" className="navbar-brand">Support Desk</Link>

                {user && (
                    <div className="d-flex align-items-center gap-3 text-light">
                        {user.role === 'Customer' && (
                            <Link to="/tickets/new" className="btn btn-sm btn-primary">+ New Ticket</Link>
                        )}
                        <span>
                            {user.name} <span className="badge text-bg-secondary">{user.role}</span>
                        </span>
                        <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}