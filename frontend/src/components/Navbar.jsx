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
                : "text-zinc-400 hover:text-zinc-100"
        }`

    return (
        <header className="bg-[#18181B] border-b border-[#27272A]">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#8B5CF6] flex items-center justify-center text-white font-bold text-sm">
                            G
                        </div>
                        <span className="font-semibold text-white">
                            {user.role === "technicien" ? "GeoAssist Pro" : "GeoAssist"}
                        </span>
                    </div>

                    <nav className="flex items-center gap-2">
                        {user.role === "client" ? (
                            <>
                                <NavLink to="/client/interventions" className={linkClass}>Mes signalements</NavLink>
                                <NavLink to="/client/sites" className={linkClass}>Carte des sites</NavLink>
                                <NavLink to="/client/statistiques" className={linkClass}>Statistiques</NavLink>
                            </>
                        ) : (
                            <>
                                <NavLink to="/technicien/proximite" className={linkClass}>Interventions proches</NavLink>
                                <NavLink to="/technicien/missions" className={linkClass}>Ma mission active</NavLink>
                            </>
                        )}
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-[#09090B] border border-[#27272A] rounded-full px-3 py-1.5 text-sm">
                        <span className="w-5 h-5 rounded-full bg-[#A855F7] inline-block" />
                        <span className="text-zinc-200">{user.nom} · <span className="capitalize text-zinc-400">{user.role}</span></span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#27272A] hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                    >
                        Déconnexion
                    </button>
                </div>
            </div>
        </header>
    )
}