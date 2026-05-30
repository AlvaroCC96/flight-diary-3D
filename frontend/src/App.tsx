import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/layout/Layout'
import LoginPage from './pages/Login'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import MapPage from './pages/Map'
import FlightsPage from './pages/Flights'
import FlightDetailPage from './pages/FlightDetailPage'
import AddFlightPage from './pages/AddFlight'
import StatsPage from './pages/Stats'

function Protected({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/flights" element={<FlightsPage />} />
          <Route path="/flights/add" element={<AddFlightPage />} />
          <Route path="/flights/:id" element={<FlightDetailPage />} />
          <Route path="/stats" element={<StatsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
