import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import api from "../../services/api.js"

const STATUTS = [
    { value: "a_prendre_en_charge", label: "À prendre en charge" },
    { value: "affectee", label: "Affectée" },
    { value: "en_cours", label: "En cours" },
    { value: "terminee", label: "Terminée" }
]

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
            const [sitesRes, secteursRes] = await Promise.all([
                api.get("/sites"),
                api.get("/secteurs")
            ])
            setSites(sitesRes.data)
            setSecteurs(secteursRes.data)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur chargement des données")
        }
    }

    const loadInterventions = async () => {
        setLoading(true)
        setError("")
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
            setMessage("Intervention signalée avec succès")
            await loadInterventions()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du signalement")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div style={{ maxWidth: "1100px", margin: "24px auto", padding: "0 16px" }}>
            <h2>Mes Interventions</h2>

            {error && <p style={{ color: "#dc2626", background: "#fee2e2", padding: "10px", borderRadius: "6px" }}>{error}</p>}
            {message && <p style={{ color: "#15803d", background: "#dcfce7", padding: "10px", borderRadius: "6px" }}>{message}</p>}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "24px", alignItems: "start" }}>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px", border: "1px solid #cbd5e1", borderRadius: "8px" }}>
                    <h3>Signaler une panne</h3>
                    <input
                        type="text"
                        placeholder="Titre de la panne"
                        value={titre}
                        onChange={(e) => setTitre(e.target.value)}
                        required
                        style={{ padding: "8px" }}
                    />
                    <textarea
                        placeholder="Description détaillée"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows={3}
                        style={{ padding: "8px" }}
                    />
                    <select
                        value={siteId}
                        onChange={(e) => setSiteId(e.target.value)}
                        required
                        style={{ padding: "8px" }}
                    >
                        <option value="">-- Choisir un site (secteur actif) --</option>
                        {activeSites.map((s) => (
                            <option key={s._id} value={s._id}>
                                {s.nom} ({s.secteur?.libelle})
                            </option>
                        ))}
                    </select>
                    <button type="submit" disabled={submitting} style={{ padding: "10px", cursor: "pointer" }}>
                        {submitting ? "Envoi..." : "Signaler la panne"}
                    </button>
                </form>

                <div>
                    <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
                        <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)} style={{ padding: "8px", flex: 1 }}>
                            <option value="">Tous les statuts</option>
                            {STATUTS.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                        <select value={filterSecteur} onChange={(e) => setFilterSecteur(e.target.value)} style={{ padding: "8px", flex: 1 }}>
                            <option value="">Tous les secteurs</option>
                            {secteurs.map((sec) => (
                                <option key={sec._id} value={sec._id}>{sec.libelle}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ height: "250px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1", marginBottom: "16px" }}>
                        <MapContainer center={[33.5731, -7.5898]} zoom={10} style={{ height: "100%", width: "100%" }}>
                            <TileLayer
                                attribution="&copy; OpenStreetMap contributors"
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {interventions.map((i) => (
                                i.location?.coordinates && (
                                    <Marker key={i._id} position={[i.location.coordinates[1], i.location.coordinates[0]]}>
                                        <Popup>
                                            <strong>{i.titre}</strong>
                                            <br />
                                            {i.site?.nom} — {i.statut}
                                        </Popup>
                                    </Marker>
                                )
                            ))}
                        </MapContainer>
                    </div>

                    {loading ? (
                        <p>Chargement...</p>
                    ) : interventions.length === 0 ? (
                        <p>Aucune intervention trouvée.</p>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {interventions.map((i) => (
                                <div key={i._id} style={{ padding: "12px", border: "1px solid #e2e8f0", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <strong>{i.titre}</strong>
                                        <div style={{ fontSize: "13px", color: "#475569" }}>
                                            Site : {i.site?.nom} | Secteur : {i.secteur?.libelle}
                                        </div>
                                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                                            Statut : <strong>{i.statut}</strong>
                                        </div>
                                    </div>
                                    <Link to={`/interventions/${i._id}`} style={{ padding: "6px 12px", background: "#1e293b", color: "#fff", textDecoration: "none", borderRadius: "4px" }}>
                                        Détail & Journal
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}