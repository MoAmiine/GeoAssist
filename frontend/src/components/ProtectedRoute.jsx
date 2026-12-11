import { Navigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"

export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth()

    if (loading) return <p style={{ padding: "2rem" }}>Chargement...</p>
    if (!user) return <Navigate to="/login" replace />
    if (roles && !roles.includes(user.role)) {
        const home = user.role === "client" ? "/client/sites" : "/technicien/proximite"
        return <Navigate to={home} replace />
    }

    return children
}