import { NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    if (!user) return null

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    const linkClass = ({ isActive }) =>
        `px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
            isActive
                ? "bg-[#7C3AED]/30 text-[#C4B5FD] border border-[#7C3AED]/50"
                : "text-zinc-400 hover:text-zinc-100 border border-transparent"
        }`

    return (
        <header className="bg-[#18181B] border-b border-[#27272A] sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#8B5CF6] flex items-center justify-center text-white shadow-sm shadow-[#8B5CF6]/30">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <span className="font-semibold text-white tracking-tight">GeoAssist</span>
                    </div>

                    <nav className="flex items-center gap-2">
                        {user.role === "client" ? (
                            <>
                                <NavLink to="/client/interventions" className={linkClass}>Mes signalements</NavLink>
                                <NavLink to="/client/sites" className={linkClass}>Mes sites</NavLink>
                                <NavLink to="/client/statistiques" className={linkClass}>Statistiques</NavLink>
                            </>
                        ) : (
                            <>
                                <NavLink to="/technicien/proximite" className={linkClass}>Interventions proches</NavLink>
                                <NavLink to="/technicien/missions" className={linkClass}>Mes missions</NavLink>
                            </>
                        )}
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-2.5 bg-[#09090B] border border-[#27272A] rounded-full px-3.5 py-1.5 text-sm">
                        <span className="w-4 h-4 rounded-full bg-[#A855F7] inline-block shrink-0" />
                        <span className="text-zinc-200 font-medium">
                            {user.nom} <span className="text-zinc-500">·</span>{" "}
                            <span className="capitalize text-zinc-400 font-normal">{user.role}</span>
                        </span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-rose-950/70 hover:bg-rose-900/80 text-rose-400 border border-rose-800/50 transition cursor-pointer"
                    >
                        Déconnexion
                    </button>
                </div>
            </div>
        </header>
    )
}