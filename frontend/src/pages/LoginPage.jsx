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
            setError(err.response?.data?.message || "Identifiants incorrects")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#09090B] grid lg:grid-cols-12">
            <div className="lg:col-span-5 bg-gradient-to-br from-[#2E1065] via-[#1C0B3B] to-[#110824] p-10 lg:p-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#27272A]">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#8B5CF6] flex items-center justify-center text-white shadow-lg shadow-[#8B5CF6]/30">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <span className="text-xl font-bold text-white tracking-tight">GeoAssist</span>
                </div>

                <div className="my-12 space-y-6">
                    <div className="space-y-3">
                        <h1 className="text-3xl lg:text-4xl font-bold text-white leading-tight tracking-tight">
                            Pilotez vos interventions techniques en temps réel.
                        </h1>
                        <p className="text-sm lg:text-base text-purple-200/75 leading-relaxed max-w-md">
                            Centralisez les signalements de pannes, localisez vos sites sur carte interactive et mobilisez vos techniciens les plus proches en un clic.
                        </p>
                    </div>

                    <ul className="space-y-3 text-sm text-purple-200/85">
                        <li className="flex items-center gap-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                            Localisation précise de vos sites et incidents
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                            Recherche et prise en charge par proximité
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                            Suivi complet des missions et délais par secteur
                        </li>
                    </ul>
                </div>

                <div className="text-xs text-purple-300/50">
                    © 2026 GeoAssist · Interventions techniques de proximité
                </div>
            </div>

            <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-[#09090B]">
                <div className="w-full max-w-md bg-[#18181B] border border-[#27272A] rounded-2xl p-8 shadow-2xl">
                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-white">Connexion</h2>
                        <p className="text-sm text-zinc-400 mt-1">Accédez à votre espace GeoAssist</p>
                    </div>

                    {error && (
                        <div className="mb-5 px-3.5 py-2.5 rounded-xl text-xs bg-rose-950/70 text-rose-400 border border-rose-800/50">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Adresse email</label>
                            <input
                                type="email"
                                placeholder="nom@entreprise.ma"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#8B5CF6] transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Mot de passe</label>
                            <input
                                type="password"
                                placeholder="••••••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#8B5CF6] transition"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-medium text-sm transition cursor-pointer disabled:opacity-50 mt-2"
                        >
                            {submitting ? "Connexion en cours..." : "Se connecter"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}