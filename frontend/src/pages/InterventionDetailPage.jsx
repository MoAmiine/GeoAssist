import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import api from "../services/api.js"
import StatusBadge from "../components/StatusBadge.jsx"

const STEPS = [
    { key: "a_prendre_en_charge", label: "1. À prendre en charge" },
    { key: "affectee", label: "2. Affectée" },
    { key: "en_cours", label: "3. En cours" },
    { key: "terminee", label: "4. Terminée" }
]

export default function InterventionDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [intervention, setIntervention] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [texte, setTexte] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const loadDetail = async () => {
        setLoading(true)
        setError("")
        try {
            const { data } = await api.get(`/interventions/${id}`)
            setIntervention(data)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement détail")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDetail()
    }, [id])

    const handleAddNote = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            await api.post(`/interventions/${id}/notes`, { texte })
            setTexte("")
            await loadDetail()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur ajout note")
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <p className="p-6 text-zinc-400">Chargement...</p>
    if (error && !intervention) return <p className="p-6 text-rose-400">{error}</p>
    if (!intervention) return null

    const currentIdx = STEPS.findIndex((s) => s.key === intervention.statut)
    const isClosed = intervention.statut === "terminee"
    const coords = intervention.location?.coordinates

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <button onClick={() => navigate(-1)} className="text-xs text-zinc-400 hover:text-white transition cursor-pointer">
                ← Retour <span className="text-zinc-600 mx-1">/</span> <span className="text-zinc-300">{intervention.titre}</span>
            </button>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-xl font-bold text-white">{intervention.titre} — {intervention.site?.nom}</h1>
                        <StatusBadge statut={intervention.statut} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#09090B] border border-[#27272A] rounded-xl p-3">
                        {STEPS.map((step, idx) => {
                            const done = idx < currentIdx || (isClosed && idx === currentIdx)
                            const active = idx === currentIdx && !isClosed
                            const boxClass = done
                                ? "bg-emerald-950/60 border-emerald-700/50 text-emerald-300"
                                : active
                                    ? "bg-[#7C3AED]/30 border-[#8B5CF6] text-white"
                                    : "bg-[#18181B] border-[#27272A] text-zinc-500"
                            return (
                                <div key={step.key} className={`p-3 rounded-lg border text-xs ${boxClass}`}>
                                    <div className="font-semibold">{step.label}</div>
                                    <div className="mt-1 opacity-80">{done ? "Validé ✓" : active ? "Actuel" : "En attente"}</div>
                                </div>
                            )
                        })}
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-white mb-1">Description du signalement</h3>
                        <p className="text-sm text-zinc-400">{intervention.description}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#A855F7] shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-white">
                                Technicien assigné : {intervention.technicien?.nom || "En attente d'affectation"}
                            </p>
                            <p className="text-xs text-purple-200/80">
                                {intervention.notes.length} note(s) enregistrée(s)
                            </p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 pt-2 border-t border-[#27272A]">
                        <div>
                            <h3 className="text-sm font-semibold text-white mb-3">Historique des statuts</h3>
                            <div className="space-y-2.5">
                                {intervention.historique.map((h, idx) => (
                                    <div key={idx} className="p-3 rounded-lg bg-[#09090B] border border-[#27272A] text-xs">
                                        <span className="font-semibold text-white">{h.statut}</span> · <span className="text-zinc-400">{h.auteur?.nom}</span>
                                        <div className="text-zinc-500 mt-0.5">{new Date(h.date).toLocaleString()}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-white mb-3">Notes ({intervention.notes.length})</h3>
                            {error && <p className="text-xs text-rose-400 mb-2">{error}</p>}

                            <div className="space-y-2 mb-3">
                                {intervention.notes.map((n, idx) => (
                                    <div key={idx} className="p-3 rounded-lg bg-[#09090B] border border-[#27272A] text-xs">
                                        <p className="text-zinc-200">{n.texte}</p>
                                        <p className="text-zinc-500 mt-1">{n.auteur?.nom} · {new Date(n.date).toLocaleString()}</p>
                                    </div>
                                ))}
                            </div>

                            {isClosed ? (
                                <p className="text-xs text-amber-400">Intervention clôturée : ajout de note désactivé.</p>
                            ) : (
                                <form onSubmit={handleAddNote} className="space-y-2">
                                    <textarea
                                        rows={3}
                                        maxLength={1000}
                                        placeholder="Ajouter une note (1 à 1000 caractères)"
                                        value={texte}
                                        onChange={(e) => setTexte(e.target.value)}
                                        required
                                        className="w-full p-3 rounded-lg bg-[#09090B] border border-[#27272A] text-white text-xs"
                                    />
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-[#A855F7]">{texte.length} / 1000</span>
                                        <button type="submit" disabled={submitting || !texte.trim()} className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium cursor-pointer disabled:opacity-50">
                                            {submitting ? "Envoi..." : "Ajouter"}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    {coords && (
                        <div className="relative h-60 rounded-2xl overflow-hidden border border-[#27272A]">
                            <div className="absolute top-3 left-3 z-[400] px-3 py-1.5 rounded-lg bg-[#09090B]/90 border border-[#7C3AED]/60 text-xs text-zinc-200 backdrop-blur-sm">
                                <span className="font-semibold text-white">{intervention.site?.nom}</span>
                            </div>
                            <MapContainer center={[coords[1], coords[0]]} zoom={13} className="h-full w-full">
                                <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <Marker position={[coords[1], coords[0]]}>
                                    <Popup>{intervention.site?.nom}</Popup>
                                </Marker>
                            </MapContainer>
                        </div>
                    )}

                    <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3 text-xs">
                        <h3 className="text-sm font-semibold text-white">Informations du site</h3>
                        <div className="flex justify-between gap-2"><span className="text-zinc-400">Secteur</span><span className="text-white font-medium">{intervention.secteur?.libelle}</span></div>
                        <div className="flex justify-between gap-2"><span className="text-zinc-400">Site</span><span className="text-white font-medium">{intervention.site?.nom}</span></div>
                        {intervention.site?.adresse && <div className="flex justify-between gap-2"><span className="text-zinc-400">Adresse</span><span className="text-white text-right">{intervention.site.adresse}</span></div>}
                        <div className="flex justify-between gap-2"><span className="text-zinc-400">Signalée le</span><span className="text-white">{new Date(intervention.createdAt).toLocaleDateString()}</span></div>
                    </div>
                </div>
            </div>
        </div>
    )
}