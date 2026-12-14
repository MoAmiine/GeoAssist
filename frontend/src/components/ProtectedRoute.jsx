import { Navigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"

export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth()

    if (loading) return <p className="p-6 text-sm text-zinc-400">Chargement...</p>
    if (!user) return <Navigate to="/login" replace />
    if (roles && !roles.includes(user.role)) {
        const home = user.role === "client" ? "/client/interventions" : "/technicien/proximite"
        return <Navigate to={home} replace />
    }

    return children
}