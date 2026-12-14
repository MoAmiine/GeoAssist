import { useEffect, useState } from "react"
import api from "../../services/api.js"

export default function StatistiquesPage() {
    const [stats, setStats] = useState([])
    const [dateDebut, setDateDebut] = useState("")
    const [dateFin, setDateFin] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadStats = async (debut = dateDebut, fin = dateFin) => {
        setLoading(true)
        setError("")
        try {
            const params = new URLSearchParams()
            if (debut) params.append("dateDebut", debut)
            if (fin) params.append("dateFin", fin)
            const query = params.toString() ? `?${params.toString()}` : ""
            const { data } = await api.get(`/statistiques/secteurs${query}`)
            setStats(data)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement des statistiques")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadStats("", "")
    }, [])

    const handleFilter = (e) => {
        e.preventDefault()
        loadStats(dateDebut, dateFin)
    }

    const handleReset = () => {
        setDateDebut("")
        setDateFin("")
        loadStats("", "")
    }

    const totalGlobal = stats.reduce((sum, s) => sum + s.total, 0)
    const termineesGlobal = stats.reduce((sum, s) => sum + s.terminees, 0)
    const tauxCloture = totalGlobal > 0 ? Math.round((termineesGlobal / totalGlobal) * 100) : 0
    const enAttenteGlobal = totalGlobal - termineesGlobal
    const topSecteur = stats.reduce((best, s) => (!best || s.total > best.total ? s : best), null)
    const maxTotal = Math.max(...stats.map((s) => s.total), 1)

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-white">Statistiques par secteur</h1>
                    <p className="text-xs text-zinc-400 mt-1">Suivi du volume d'interventions et des délais moyens de résolution</p>
                </div>

                <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl p-1.5">
                    <input
                        type="date"
                        value={dateDebut}
                        onChange={(e) => setDateDebut(e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                    <input
                        type="date"
                        value={dateFin}
                        onChange={(e) => setDateFin(e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                    <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium transition cursor-pointer">
                        Filtrer
                    </button>
                    <button type="button" onClick={handleReset} className="px-2.5 py-1.5 rounded-lg bg-[#27272A] hover:bg-zinc-700 text-zinc-200 text-xs transition cursor-pointer">
                        Réinitialiser
                    </button>
                </form>
            </div>

            {error && <div className="px-4 py-3 rounded-xl bg-rose-950/70 text-rose-400 border border-rose-800/50 text-sm">{error}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">Total Interventions</p>
                    <p className="text-3xl font-bold text-white mt-1">{String(totalGlobal).padStart(2, "0")}</p>
                </div>
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">Taux de clôture</p>
                    <p className="text-3xl font-bold text-emerald-400 mt-1">{tauxCloture}%</p>
                </div>
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">Secteur le plus actif</p>
                    <p className="text-xl font-bold text-[#A855F7] mt-2 truncate">{topSecteur ? topSecteur.libelle : "—"}</p>
                </div>
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">En attente / En cours</p>
                    <p className="text-3xl font-bold text-amber-400 mt-1">{String(enAttenteGlobal).padStart(2, "0")}</p>
                </div>
            </div>

            {loading ? (
                <p className="text-sm text-zinc-400">Chargement...</p>
            ) : stats.length === 0 ? (
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                    Aucune intervention sur cette période.
                </div>
            ) : (
                <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4">
                        <h2 className="text-base font-semibold text-white">Volume d'interventions par Secteur</h2>
                        <div className="space-y-4">
                            {stats.map((s) => (
                                <div key={s.secteurId} className="space-y-1.5">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-zinc-200 font-medium">
                                            {s.libelle} {!s.actif && <span className="text-zinc-500">(Inactif)</span>}
                                        </span>
                                        <span className="text-zinc-400">{s.total} intervention(s)</span>
                                    </div>
                                    <div className="h-2.5 w-full rounded-full bg-[#09090B] overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7]"
                                            style={{ width: `${(s.total / maxTotal) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-6 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4 overflow-x-auto">
                        <h2 className="text-base font-semibold text-white">Détail par secteur</h2>
                        <div className="space-y-2.5">
                            <div className="grid grid-cols-4 gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-xs font-semibold text-[#C4B5FD]">
                                <span>Secteur</span>
                                <span className="text-center">Total</span>
                                <span className="text-center">Terminées</span>
                                <span className="text-right">Délai moyen</span>
                            </div>
                            {stats.map((s) => (
                                <div key={s.secteurId} className="grid grid-cols-4 gap-2 px-4 py-3 rounded-xl bg-[#09090B] border border-[#27272A] text-xs items-center">
                                    <span className="text-white font-medium truncate">
                                        {s.libelle} {!s.actif && <span className="text-zinc-500">(Inactif)</span>}
                                    </span>
                                    <span className="text-center text-zinc-200 font-semibold">{s.total}</span>
                                    <span className="text-center text-emerald-400 font-semibold">{s.terminees}</span>
                                    <span className="text-right text-zinc-300">
                                        {s.delaiMoyenMinutes !== null ? `${s.delaiMoyenMinutes} min` : "Non renseigné"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}