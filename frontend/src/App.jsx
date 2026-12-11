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


export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/client/sites" element={
            <ProtectedRoute roles={["client"]}><div style={{ padding: 24 }}><SitesPage /></div></ProtectedRoute>
          } />
          <Route path="/client/interventions" element={
            <ProtectedRoute roles={["client"]}><div style={{ padding: 24 }}><InterventionsPage /></div></ProtectedRoute>
          } />
          <Route path="/interventions/:id" element={
            <ProtectedRoute roles={["client", "technicien"]}><InterventionDetailPage /></ProtectedRoute>
          } />
          <Route path="/client/statistiques" element={
            <ProtectedRoute roles={["client"]}><div style={{ padding: 24 }}>Statistiques (Client)</div></ProtectedRoute>
          } />

          <Route path="/technicien/proximite" element={
            <ProtectedRoute roles={["technicien"]}><div style={{ padding: 24 }}><ProximitePage /></div></ProtectedRoute>
          } />
          <Route path="/technicien/missions" element={
            <ProtectedRoute roles={["technicien"]}><div style={{ padding: 24 }}><MesMissionsPage /></div></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}