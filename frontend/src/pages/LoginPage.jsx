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
        return <Navigate to={user.role === "client" ? "/client/interventions" : "/technicien/proximite"} replace />
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            const loggedUser = await login(email, password)
            navigate(loggedUser.role === "client" ? "/client/interventions" : "/technicien/proximite")
        } catch (err) {
            setError(err.response?.data?.message || "Erreur de connexion")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-4">
            <div className="w-full max-w-4xl grid md:grid-cols-2 bg-[#18181B] border border-[#27272A] rounded-2xl overflow-hidden">
                <div className="p-8 bg-gradient-to-br from-[#7C3AED]/30 via-[#18181B] to-[#09090B] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#27272A]">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-[#8B5CF6] flex items-center justify-center text-white font-bold">G</div>
                        <span className="text-lg font-bold text-white">GeoAssist</span>
                    </div>
                    <div className="my-8">
                        <h1 className="text-2xl font-bold text-white mb-2">Interventions techniques de proximité</h1>
                        <p className="text-sm text-zinc-400">
                            Suivi géolocalisé en temps réel, recherche $geoNear et gestion complète des pannes.
                        </p>
                    </div>
                    <div className="text-xs text-zinc-500">MERN · GeoJSON · 2dsphere</div>
                </div>

                <div className="p-8 flex flex-col justify-center">
                    <h2 className="text-xl font-semibold text-white mb-1">Connexion</h2>
                    <p className="text-sm text-zinc-400 mb-6">Accédez à votre espace Client ou Technicien</p>

                    {error && (
                        <div className="mb-4 px-3 py-2 rounded-lg text-sm bg-rose-950/70 text-rose-400 border border-rose-800/50">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1.5">E-mail</label>
                            <input
                                type="email"
                                placeholder="client1@geoassist.ma"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border border-[#27272A] text-white text-sm focus:outline-none focus:border-[#8B5CF6]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Mot de passe</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border border-[#27272A] text-white text-sm focus:outline-none focus:border-[#8B5CF6]"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-medium text-sm transition cursor-pointer disabled:opacity-50"
                        >
                            {submitting ? "Connexion..." : "Se connecter"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}