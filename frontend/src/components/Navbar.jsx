import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    if (!user) return null

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    return (
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 24px", background: "#1e293b", color: "#fff" }}>
            <div style={{ display: "flex", gap: "18px", alignItems: "center" }}>
                <strong>GeoAssist</strong>
                {user.role === "client" ? (
                    <>
                        <Link to="/client/sites" style={{ color: "#e2e8f0", textDecoration: "none" }}>Mes Sites</Link>
                        <Link to="/client/interventions" style={{ color: "#e2e8f0", textDecoration: "none" }}>Interventions</Link>
                        <Link to="/client/statistiques" style={{ color: "#e2e8f0", textDecoration: "none" }}>Statistiques</Link>
                    </>
                ) : (
                    <>
                        <Link to="/technicien/proximite" style={{ color: "#e2e8f0", textDecoration: "none" }}>Proximité</Link>
                        <Link to="/technicien/missions" style={{ color: "#e2e8f0", textDecoration: "none" }}>Mes Missions</Link>
                    </>
                )}
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <span>{user.nom} ({user.role})</span>
                <button onClick={handleLogout} style={{ padding: "6px 12px", cursor: "pointer" }}>
                    Déconnexion
                </button>
            </div>
        </nav>
    )
}