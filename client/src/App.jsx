import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <nav className="navbar">
        <Link to="/"><strong>BugTracker</strong></Link>
        {user && (
          <div>
            <span>Hi, {user.name}</span>
            <button className="secondary" onClick={logout}>Logout</button>
          </div>
        )}
      </nav>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      </Routes>
    </>
  );
}