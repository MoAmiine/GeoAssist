import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import api from "../../services/api.js"
import StatusBadge from "../../components/StatusBadge.jsx"

export default function MesMissionsPage() {
    const [missions, setMissions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [texte, setTexte] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const loadMissions = async () => {
        setLoading(true)
        setError("")
        try {
            const { data } = await api.get("/interventions")
            setMissions(data)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement des missions")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadMissions()
    }, [])

    const activeMission = missions.find((m) => m.statut === "affectee" || m.statut === "en_cours")
    const pastMissions = missions.filter((m) => m.statut === "terminee")

    const handleChangeStatut = async (id, statut) => {
        setError("")
        setMessage("")
        setSubmitting(true)
        try {
            await api.patch(`/interventions/${id}/statut`, { statut })
            setMessage(statut === "en_cours" ? "Mission démarrée" : "Mission clôturée")
            await loadMissions()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur changement de statut")
        } finally {
            setSubmitting(false)
        }
    }

    const handleAddNote = async (e) => {
        e.preventDefault()
        if (!activeMission) return
        setError("")
        setMessage("")
        setSubmitting(true)
        try {
            await api.post(`/interventions/${activeMission._id}/notes`, { texte })
            setTexte("")
            await loadMissions()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur ajout de note")
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <p className="p-6 text-zinc-400">Chargement...</p>

    const coords = activeMission?.location?.coordinates

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            {error && <div className="px-4 py-3 rounded-xl bg-rose-950/70 text-rose-400 border border-rose-800/50 text-sm">{error}</div>}
            {message && <div className="px-4 py-3 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-800/50 text-sm">{message}</div>}

            {activeMission ? (
                <>
                    <div className="p-4 rounded-xl bg-[#7C3AED]/25 border border-[#7C3AED]/50 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-white">
                            Mission en cours : {activeMission.titre} · {activeMission.site?.nom}
                        </span>
                        <StatusBadge statut={activeMission.statut} />
                    </div>

                    <div className="grid lg:grid-cols-12 gap-6 items-start">
                        <div className="lg:col-span-7 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-5">
                            <div>
                                <h2 className="text-xl font-bold text-white">{activeMission.titre} — {activeMission.site?.nom}</h2>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Secteur : {activeMission.secteur?.libelle} · Signalé le {new Date(activeMission.createdAt).toLocaleString()}
                                </p>
                            </div>

                            <p className="text-sm text-zinc-300">{activeMission.description}</p>

                            <div className="space-y-3 pt-2 border-t border-[#27272A]">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-zinc-300 font-medium">
                                        Notes d'intervention ({activeMission.notes?.length || 0})
                                    </span>
                                    <span className="text-[#A855F7]">{texte.length} / 1000</span>
                                </div>

                                {activeMission.notes?.length > 0 ? (
                                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                        {activeMission.notes.map((n, idx) => (
                                            <div key={n._id || idx} className="p-3 rounded-xl bg-[#09090B] border border-[#27272A] text-xs">
                                                <p className="text-zinc-200">{n.texte}</p>
                                                <p className="text-zinc-500 mt-1">
                                                    <span className="text-zinc-400 font-medium">{n.auteur?.nom || "Auteur inconnu"}</span>
                                                    {n.auteur?.role && <span className="capitalize"> ({n.auteur.role})</span>}
                                                    {" · "}
                                                    {new Date(n.date).toLocaleString()}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-zinc-500">Aucune note enregistrée pour le moment.</p>
                                )}

                                <form onSubmit={handleAddNote} className="space-y-2">
                                    <textarea
                                        rows={3}
                                        maxLength={1000}
                                        value={texte}
                                        onChange={(e) => setTexte(e.target.value)}
                                        placeholder="Ajouter une observation terrain (1 à 1000 caractères)..."
                                        className="w-full p-3 rounded-xl bg-[#09090B] border border-[#27272A] text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#8B5CF6]"
                                    />
                                    <button
                                        type="submit"
                                        disabled={submitting || !texte.trim()}
                                        className="px-4 py-2 rounded-xl bg-[#27272A] hover:bg-zinc-700 text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
                                    >
                                        Enregistrer la note
                                    </button>
                                </form>
                            </div>

                            <div className="flex gap-3 pt-2 border-t border-[#27272A]">
                                <button
                                    onClick={() => handleChangeStatut(activeMission._id, "en_cours")}
                                    disabled={submitting || activeMission.statut !== "affectee"}
                                    className="px-4 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium cursor-pointer disabled:opacity-40"
                                >
                                    {activeMission.statut === "en_cours" ? "Démarrer (Déjà en cours)" : "Démarrer l'intervention"}
                                </button>
                                <button
                                    onClick={() => handleChangeStatut(activeMission._id, "terminee")}
                                    disabled={submitting || activeMission.statut !== "en_cours"}
                                    className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium cursor-pointer disabled:opacity-40"
                                >
                                    Clôturer l'intervention ✓
                                </button>
                                <Link to={`/interventions/${activeMission._id}`} className="ml-auto self-center text-xs text-[#A855F7] hover:underline">
                                    Voir journal →
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5 space-y-4">
                            {coords && (
                                <div className="relative h-64 rounded-2xl overflow-hidden border border-[#27272A]">
                                    <div className="absolute top-3 left-3 z-[400] px-3 py-1.5 rounded-lg bg-[#09090B]/90 border border-[#7C3AED]/60 text-xs text-zinc-200 backdrop-blur-sm">
                                        <span className="font-semibold text-white">{activeMission.site?.nom}</span>
                                    </div>
                                    <MapContainer center={[coords[1], coords[0]]} zoom={13} className="h-full w-full">
                                        <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <Marker position={[coords[1], coords[0]]}>
                                            <Popup>{activeMission.site?.nom}</Popup>
                                        </Marker>
                                    </MapContainer>
                                </div>
                            )}

                            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-2.5 text-xs">
                                <h3 className="text-sm font-semibold text-white">Détails du site</h3>
                                <div className="flex justify-between gap-2"><span className="text-zinc-400">Site</span><span className="text-white font-medium">{activeMission.site?.nom}</span></div>
                                <div className="flex justify-between gap-2"><span className="text-zinc-400">Adresse</span><span className="text-white text-right">{activeMission.site?.adresse}</span></div>
                                <div className="flex justify-between gap-2"><span className="text-zinc-400">Secteur</span><span className="text-white">{activeMission.secteur?.libelle}</span></div>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                    Aucune mission active. Consultez <Link to="/technicien/proximite" className="text-[#A855F7] underline">Interventions proches</Link> pour prendre une demande.
                </div>
            )}

            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-semibold text-white">Missions terminées ({pastMissions.length})</h3>
                {pastMissions.length === 0 ? (
                    <p className="text-sm text-zinc-400">Aucune mission terminée.</p>
                ) : (
                    pastMissions.map((m) => (
                        <div key={m._id} className="p-4 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-white">{m.titre} · {m.site?.nom}</p>
                                <p className="text-xs text-zinc-400 mt-0.5">{m.secteur?.libelle}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <StatusBadge statut={m.statut} />
                                <Link to={`/interventions/${m._id}`} className="text-xs text-[#A855F7] hover:underline">Détails →</Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}