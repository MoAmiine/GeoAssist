import { useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"

export default function LoginPage() {
    const { user, login } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    if (user) {
        return <Navigate to={user.role === "client" ? "/client/sites" : "/technicien/proximite"} replace />
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            const loggedUser = await login(email, password)
            navigate(loggedUser.role === "client" ? "/client/sites" : "/technicien/proximite")
        } catch (err) {
            setError(err.response?.data?.message || "Erreur de connexion")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div style={{ maxWidth: "400px", margin: "80px auto", padding: "24px", border: "1px solid #cbd5e1", borderRadius: "8px" }}>
            <h2>Connexion GeoAssist</h2>
            {error && <p style={{ color: "#dc2626", background: "#fee2e2", padding: "8px", borderRadius: "4px" }}>{error}</p>}
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <input
                    type="email"
                    placeholder="E-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ padding: "8px" }}
                />
                <input
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ padding: "8px" }}
                />
                <button type="submit" disabled={submitting} style={{ padding: "10px", cursor: "pointer" }}>
                    {submitting ? "Connexion..." : "Se connecter"}
                </button>
            </form>
        </div>
    )
}