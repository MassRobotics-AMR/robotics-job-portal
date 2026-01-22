import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import CandidateLogin from './pages/CandidateLogin';
import CompanyLogin from './pages/CompanyLogin';
import Register from './pages/Register';
import CandidateDashboard from './pages/CandidateDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import BatchUpload from './pages/BatchUpload';

function Nav() {
  const { user, logout } = useAuth();

  return (
    <nav className="nav">
      <div className="nav-content">
        <Link to="/" className="nav-brand">
          <img src="/massrobotics-logo.jpg" alt="MassRobotics" style={{ height: '40px' }} />
          <span className="logo-subtitle">Job Portal</span>
        </Link>
        <div className="nav-links">
          {user?.userType === 'COMPANY' ? (
            <>
              <span>Welcome, {user.profile?.name}</span>
              <button onClick={logout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login/candidate">Candidate Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function ProtectedRoute({ children, allowedUserType }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!user) {
    const loginPath = allowedUserType === 'COMPANY' ? '/login/company' : '/login/candidate';
    return <Navigate to={loginPath} replace />;
  }

  if (allowedUserType && user.userType !== allowedUserType) {
    const redirectTo = user.userType === 'CANDIDATE' ? '/candidate' : '/company';
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}

function Home() {
  const { user } = useAuth();
  const isCompanyLoggedIn = user?.userType === 'COMPANY';

  return (
    <div className="container">
      <div style={{
        textAlign: 'center',
        padding: '60px 40px',
        background: 'white',
        border: '2px solid #d90b1c',
        borderRadius: '8px',
      }}>
        <div style={{ marginBottom: '24px' }}>
          <img src="/massrobotics-logo.jpg" alt="MassRobotics" style={{ height: '50px', marginBottom: '16px' }} />
          <h1 style={{ color: '#202731' }}>Job Portal</h1>
        </div>
        <p style={{ color: '#6b7280', marginBottom: '32px', fontSize: '18px' }}>
          Connecting robotics talent with innovative companies in the MassRobotics ecosystem
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/login/candidate" className="btn btn-primary">
            Candidate Login
          </Link>
          <Link to={isCompanyLoggedIn ? "/company" : "/login/company"} className="btn btn-secondary">
            For Residents
          </Link>
          <Link to="/batch" className="btn btn-outline">
            Batch Resumes
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Navigate to="/login/candidate" replace />} />
        <Route path="/login/candidate" element={<CandidateLogin />} />
        <Route path="/login/company" element={<CompanyLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/batch" element={<BatchUpload />} />
        <Route
          path="/candidate/*"
          element={
            <ProtectedRoute allowedUserType="CANDIDATE">
              <CandidateDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/*"
          element={
            <ProtectedRoute allowedUserType="COMPANY">
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}
