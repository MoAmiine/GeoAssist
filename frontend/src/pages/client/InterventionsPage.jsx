import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import api from "../../services/api.js"
import StatusBadge from "../../components/StatusBadge.jsx"

export default function InterventionsPage() {
    const [interventions, setInterventions] = useState([])
    const [sites, setSites] = useState([])
    const [secteurs, setSecteurs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")

    const [filterStatut, setFilterStatut] = useState("")
    const [filterSecteur, setFilterSecteur] = useState("")

    const [titre, setTitre] = useState("")
    const [description, setDescription] = useState("")
    const [siteId, setSiteId] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const loadReferences = async () => {
        try {
            const [sitesRes, secteursRes] = await Promise.all([api.get("/sites"), api.get("/secteurs")])
            setSites(sitesRes.data)
            setSecteurs(secteursRes.data)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement")
        }
    }

    const loadInterventions = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (filterStatut) params.append("statut", filterStatut)
            if (filterSecteur) params.append("secteur", filterSecteur)
            const query = params.toString() ? `?${params.toString()}` : ""
            const { data } = await api.get(`/interventions${query}`)
            setInterventions(data)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement des interventions")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadReferences()
    }, [])

    useEffect(() => {
        loadInterventions()
    }, [filterStatut, filterSecteur])

    const activeSites = sites.filter((s) => s.secteur?.actif)
    const selectedSite = activeSites.find((s) => s._id === siteId)
    const enCoursCount = interventions.filter((i) => i.statut === "en_cours" || i.statut === "affectee").length
    const termineesCount = interventions.filter((i) => i.statut === "terminee").length

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setMessage("")
        setSubmitting(true)
        try {
            await api.post("/interventions", { titre, description, site: siteId })
            setTitre("")
            setDescription("")
            setSiteId("")
            setMessage("Signalement envoyé avec succès")
            await loadInterventions()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du signalement")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            {error && <div className="px-4 py-3 rounded-xl bg-rose-950/70 text-rose-400 border border-rose-800/50 text-sm">{error}</div>}
            {message && <div className="px-4 py-3 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-800/50 text-sm">{message}</div>}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">Total signalements</p>
                    <p className="text-3xl font-bold text-white mt-1">{String(interventions.length).padStart(2, "0")}</p>
                    <p className="text-xs text-zinc-500 mt-1">Sur {activeSites.length} sites actifs</p>
                </div>
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">En cours / Affectées</p>
                    <p className="text-3xl font-bold text-[#A855F7] mt-1">{String(enCoursCount).padStart(2, "0")}</p>
                    <p className="text-xs text-zinc-500 mt-1">Prise en charge active</p>
                </div>
                <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5">
                    <p className="text-xs text-zinc-400">Interventions terminées</p>
                    <p className="text-3xl font-bold text-emerald-400 mt-1">{String(termineesCount).padStart(2, "0")}</p>
                    <p className="text-xs text-zinc-500 mt-1">Clôturées avec notes</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleSubmit} className="lg:col-span-4 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white">Nouveau Signalement</h2>
                    <div className="p-3 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 text-xs text-purple-200 leading-relaxed">
                        La localisation et le secteur du site sont automatiquement associés et figés dès le premier signalement.
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Site concerné</label>
                        <select value={siteId} onChange={(e) => setSiteId(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] text-white text-sm focus:outline-none focus:border-[#8B5CF6]">
                            <option value="">-- Choisir un site --</option>
                            {activeSites.map((s) => (
                                <option key={s._id} value={s._id}>{s.nom} ({s.secteur?.libelle})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Titre de l'incident</label>
                        <input type="text" value={titre} onChange={(e) => setTitre(e.target.value)} required placeholder="Ex : Panne équipement principal" className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#8B5CF6]" />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Description détaillée</label>
                        <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Décrivez la panne observée..." className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#8B5CF6]" />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Emplacement du site</label>
                        <input
                            type="text"
                            readOnly
                            value={selectedSite ? `${selectedSite.adresse} · ${selectedSite.secteur?.libelle}` : "Sélectionnez un site"}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] text-zinc-400 text-xs"
                        />
                    </div>

                    <button type="submit" disabled={submitting} className="w-full py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition cursor-pointer disabled:opacity-50">
                        {submitting ? "Envoi..." : "Envoyer le signalement"}
                    </button>
                </form>

                <div className="lg:col-span-8 space-y-6">
                    <div className="relative h-72 rounded-2xl overflow-hidden border border-[#27272A]">
                        {selectedSite && (
                            <div className="absolute top-3 left-3 z-[400] px-3 py-1.5 rounded-lg bg-[#09090B]/90 border border-[#7C3AED]/60 text-xs text-zinc-200 backdrop-blur-sm">
                                <span className="font-semibold text-white">{selectedSite.nom}</span> · {selectedSite.secteur?.libelle}
                            </div>
                        )}
                        <MapContainer center={[33.5731, -7.5898]} zoom={10} className="h-full w-full">
                            <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {interventions.map((i) => (
                                i.location?.coordinates && (
                                    <Marker key={i._id} position={[i.location.coordinates[1], i.location.coordinates[0]]}>
                                        <Popup><strong>{i.titre}</strong><br />{i.site?.nom}</Popup>
                                    </Marker>
                                )
                            ))}
                        </MapContainer>
                    </div>

                    <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-base font-semibold text-white">Mes interventions récentes</h3>
                            <div className="flex gap-2">
                                <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)} className="px-3 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-zinc-200">
                                    <option value="">Tous les statuts</option>
                                    <option value="a_prendre_en_charge">À prendre en charge</option>
                                    <option value="affectee">Affectée</option>
                                    <option value="en_cours">En cours</option>
                                    <option value="terminee">Terminée</option>
                                </select>
                                <select value={filterSecteur} onChange={(e) => setFilterSecteur(e.target.value)} className="px-3 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-zinc-200">
                                    <option value="">Tous les secteurs</option>
                                    {secteurs.map((sec) => (
                                        <option key={sec._id} value={sec._id}>{sec.libelle}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <p className="text-sm text-zinc-400">Chargement...</p>
                        ) : interventions.length === 0 ? (
                            <p className="text-sm text-zinc-400">Aucune intervention trouvée.</p>
                        ) : (
                            <div className="space-y-3">
                                {interventions.map((i) => (
                                    <div key={i._id} className="p-4 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-white">{i.titre} · {i.site?.nom}</p>
                                            <p className="text-xs text-zinc-400 mt-1">
                                                Technicien : {i.technicien?.nom || "En attente"} · {i.secteur?.libelle}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <StatusBadge statut={i.statut} />
                                            <Link to={`/interventions/${i._id}`} className="text-xs text-[#A855F7] hover:underline font-medium">
                                                Détails →
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}