import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import api from "../../services/api.js"
import MapPicker from "../../components/MapPicker.jsx"

export default function SitesPage() {
    const [sites, setSites] = useState([])
    const [secteurs, setSecteurs] = useState([])
    const [frozenSiteIds, setFrozenSiteIds] = useState(new Set())
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")

    const [editingId, setEditingId] = useState(null)
    const [nom, setNom] = useState("")
    const [adresse, setAdresse] = useState("")
    const [secteur, setSecteur] = useState("")
    const [coordinates, setCoordinates] = useState([-7.5898, 33.5731])
    const [submitting, setSubmitting] = useState(false)

    const loadData = async () => {
        setLoading(true)
        setError("")
        try {
            const [sitesRes, secteursRes, intervRes] = await Promise.all([
                api.get("/sites"),
                api.get("/secteurs?actif=true"),
                api.get("/interventions")
            ])
            setSites(sitesRes.data)
            setSecteurs(secteursRes.data)
            setFrozenSiteIds(new Set(intervRes.data.map((i) => i.site?._id || i.site)))
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement des sites")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const resetForm = () => {
        setEditingId(null)
        setNom("")
        setAdresse("")
        setSecteur("")
        setCoordinates([-7.5898, 33.5731])
    }

    const handleEdit = (site) => {
        setError("")
        setMessage("")
        setEditingId(site._id)
        setNom(site.nom)
        setAdresse(site.adresse)
        setSecteur(site.secteur?._id || site.secteur)
        setCoordinates(site.location.coordinates)
    }

    const isEditingFrozen = editingId ? frozenSiteIds.has(editingId) : false

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setMessage("")
        setSubmitting(true)
        try {
            if (editingId) {
                const payload = isEditingFrozen
                    ? { nom, adresse }
                    : { nom, adresse, secteur, location: { type: "Point", coordinates } }
                await api.patch(`/sites/${editingId}`, payload)
                setMessage("Site mis à jour")
            } else {
                await api.post("/sites", {
                    nom,
                    adresse,
                    secteur,
                    location: { type: "Point", coordinates }
                })
                setMessage("Site créé")
            }
            resetForm()
            await loadData()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            {error && <div className="px-4 py-3 rounded-xl bg-rose-950/70 text-rose-400 border border-rose-800/50 text-sm">{error}</div>}
            {message && <div className="px-4 py-3 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-800/50 text-sm">{message}</div>}

            <div className="grid lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleSubmit} className="lg:col-span-5 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white">{editingId ? "Modifier le site" : "Nouveau Site"}</h2>

                    {isEditingFrozen && (
                        <div className="p-3 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 text-xs text-purple-200">
                            Règle métier : La position GeoJSON et le secteur sont figés après le 1er signalement.
                        </div>
                    )}

                    <div>
                        <label className="block text-xs text-zinc-400 mb-1">Nom du site</label>
                        <input
                            type="text"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border border-[#27272A] text-white text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-zinc-400 mb-1">Adresse</label>
                        <input
                            type="text"
                            value={adresse}
                            onChange={(e) => setAdresse(e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border border-[#27272A] text-white text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-zinc-400 mb-1">Secteur actif</label>
                        <select
                            value={secteur}
                            onChange={(e) => setSecteur(e.target.value)}
                            required
                            disabled={isEditingFrozen}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border border-[#27272A] text-white text-sm disabled:opacity-50"
                        >
                            <option value="">-- Choisir un secteur --</option>
                            {secteurs.map((s) => (
                                <option key={s._id} value={s._id}>{s.code} · {s.libelle}</option>
                            ))}
                        </select>
                    </div>

                    <MapPicker coordinates={coordinates} onChange={setCoordinates} disabled={isEditingFrozen} />

                    <div className="flex gap-3 pt-2">
                        <button type="submit" disabled={submitting} className="flex-1 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium cursor-pointer">
                            {submitting ? "Enregistrement..." : editingId ? "Mettre à jour" : "Créer le site"}
                        </button>
                        {editingId && (
                            <button type="button" onClick={resetForm} className="px-4 py-2.5 rounded-lg bg-[#27272A] text-zinc-200 text-sm cursor-pointer">
                                Annuler
                            </button>
                        )}
                    </div>
                </form>

                <div className="lg:col-span-7 space-y-6">
                    <div className="h-72 rounded-2xl overflow-hidden border border-[#27272A]">
                        <MapContainer center={[33.5731, -7.5898]} zoom={11} className="h-full w-full">
                            <TileLayer attribution="&copy; CARTO" url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                            {sites.map((s) => (
                                <Marker key={s._id} position={[s.location.coordinates[1], s.location.coordinates[0]]}>
                                    <Popup><strong>{s.nom}</strong><br />{s.adresse}</Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>

                    <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-3">
                        <h3 className="text-base font-semibold text-white">Mes sites ({sites.length})</h3>
                        {loading ? (
                            <p className="text-sm text-zinc-400">Chargement...</p>
                        ) : sites.length === 0 ? (
                            <p className="text-sm text-zinc-400">Aucun site enregistré.</p>
                        ) : (
                            sites.map((s) => {
                                const frozen = frozenSiteIds.has(s._id)
                                return (
                                    <div key={s._id} className="p-4 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-white text-sm">{s.nom}</span>
                                                {frozen && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-950/70 text-amber-400 border border-amber-800/50">Figé</span>}
                                            </div>
                                            <p className="text-xs text-zinc-400 mt-1">{s.adresse}</p>
                                            <p className="text-xs text-zinc-500 mt-0.5">
                                                {s.secteur?.libelle} · [{s.location.coordinates[0]}, {s.location.coordinates[1]}]
                                            </p>
                                        </div>
                                        <button onClick={() => handleEdit(s)} className="px-3 py-1.5 rounded-lg bg-[#27272A] hover:bg-zinc-700 text-xs text-white cursor-pointer">
                                            Modifier
                                        </button>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}