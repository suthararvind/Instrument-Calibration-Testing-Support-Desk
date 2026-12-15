import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { HubProvider } from './context/HubContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import TicketListPage from './pages/TicketListPage';
import CreateTicketPage from './pages/CreateTicketPage';
import TicketDetailPage from './pages/TicketDetailPage';

function AppLayout() {
    return (
        <>
            <Navbar />
            <div className="container pb-5">
                <Outlet />  {/* yeha page render hota h */}
            </div>
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <BrowserRouter>
                    <HubProvider> {/*app ke andar SignalR connection manage karta hai*/}
                        <Routes>
                            <Route path="/login" element={<LoginPage />} />

                            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                                <Route path="/tickets" element={<TicketListPage />} />
                                <Route path="/tickets/new" element={
                                    <ProtectedRoute roles={['Customer']}><CreateTicketPage /></ProtectedRoute>
                                } />
                                <Route path="/tickets/:id" element={<TicketDetailPage />} />
                            </Route>

                            <Route path="*" element={<Navigate to="/tickets" replace />} />
                        </Routes>
                    </HubProvider>
                </BrowserRouter>
            </ToastProvider>
        </AuthProvider>
    );
}