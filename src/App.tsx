import { NavLink, Route, Routes } from 'react-router-dom'
import AdminPage from './pages/AdminPage'
import DashboardPage from './pages/DashboardPage'
import SurveyPage from './pages/SurveyPage'

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-kicker">MSMK7026 Group 7</span>
          <strong>Travel Planning & Booking Survey</strong>
        </div>
        <nav className="nav">
          <NavLink to="/" end>
            Survey
          </NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<SurveyPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  )
}
