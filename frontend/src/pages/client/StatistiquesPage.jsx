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
            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-lg font-semibold text-white">Statistiques par Secteur (Agrégation MongoDB)</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">GET /api/statistiques/secteurs · Délai moyen calculé en minutes</p>
                </div>

                <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-2">
                    <input
                        type="date"
                        value={dateDebut}
                        onChange={(e) => setDateDebut(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-white"
                    />
                    <input
                        type="date"
                        value={dateFin}
                        onChange={(e) => setDateFin(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-white"
                    />
                    <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium cursor-pointer">
                        Filtrer
                    </button>
                    <button type="button" onClick={handleReset} className="px-3 py-1.5 rounded-lg bg-[#27272A] text-zinc-200 text-xs cursor-pointer">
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
                        <h2 className="text-base font-semibold text-white">Détail par Secteur ($group)</h2>
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-[#27272A] text-zinc-400">
                                    <th className="py-2.5 pr-3">Secteur</th>
                                    <th className="py-2.5 px-3">Total</th>
                                    <th className="py-2.5 px-3">Terminées</th>
                                    <th className="py-2.5 pl-3">Délai moyen</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#27272A]">
                                {stats.map((s) => (
                                    <tr key={s.secteurId}>
                                        <td className="py-3 pr-3 text-white font-medium">
                                            {s.libelle} {!s.actif && <span className="text-zinc-500">(Inactif)</span>}
                                        </td>
                                        <td className="py-3 px-3 text-zinc-300">{s.total}</td>
                                        <td className="py-3 px-3 text-emerald-400">{s.terminees}</td>
                                        <td className="py-3 pl-3 text-zinc-300">
                                            {s.delaiMoyenMinutes !== null ? `${s.delaiMoyenMinutes} min` : "Non renseignée"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}