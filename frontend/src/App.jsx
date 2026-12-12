import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Navbar from "./components/Navbar.jsx"
import LoginPage from "./pages/LoginPage.jsx"
import SitesPage from "./pages/client/SitesPage.jsx"
import InterventionsPage from "./pages/client/InterventionsPage.jsx"
import InterventionDetailPage from "./pages/InterventionDetailPage.jsx"
import ProximitePage from "./pages/technicien/ProximitePage.jsx"
import MesMissionsPage from "./pages/technicien/MesMissionsPage.jsx"
import StatistiquesPage from "./pages/client/StatistiquesPage.jsx"

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/client/sites" element={
            <ProtectedRoute roles={["client"]}><SitesPage /></ProtectedRoute>
          } />
          <Route path="/client/interventions" element={
            <ProtectedRoute roles={["client"]}><InterventionsPage /></ProtectedRoute>
          } />
          <Route path="/interventions/:id" element={
            <ProtectedRoute roles={["client", "technicien"]}><InterventionDetailPage /></ProtectedRoute>
          } />
          <Route path="/client/statistiques" element={
            <ProtectedRoute roles={["client"]}><StatistiquesPage /></ProtectedRoute>
          } />

          <Route path="/technicien/proximite" element={
            <ProtectedRoute roles={["technicien"]}><ProximitePage /></ProtectedRoute>
          } />
          <Route path="/technicien/missions" element={
            <ProtectedRoute roles={["technicien"]}><MesMissionsPage /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}