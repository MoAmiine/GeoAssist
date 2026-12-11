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
            const frozen = new Set(intervRes.data.map((i) => i.site?._id || i.site))
            setFrozenSiteIds(frozen)
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du chargement des sites")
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
                setMessage("Site mis à jour avec succès")
            } else {
                await api.post("/sites", {
                    nom,
                    adresse,
                    secteur,
                    location: { type: "Point", coordinates }
                })
                setMessage("Site créé avec succès")
            }
            resetForm()
            await loadData()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement")
        } finally {
            setSubmitting(false)
        }
    }

    const isEditingFrozen = editingId ? frozenSiteIds.has(editingId) : false

    return (
        <div style={{ maxWidth: "1100px", margin: "24px auto", padding: "0 16px" }}>
            <h2>Mes Sites</h2>

            {error && <p style={{ color: "#dc2626", background: "#fee2e2", padding: "10px", borderRadius: "6px" }}>{error}</p>}
            {message && <p style={{ color: "#15803d", background: "#dcfce7", padding: "10px", borderRadius: "6px" }}>{message}</p>}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "start" }}>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px", border: "1px solid #cbd5e1", borderRadius: "8px" }}>
                    <h3>{editingId ? "Modifier le site" : "Nouveau site"}</h3>

                    <input
                        type="text"
                        placeholder="Nom du site"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        required
                        style={{ padding: "8px" }}
                    />

                    <input
                        type="text"
                        placeholder="Adresse"
                        value={adresse}
                        onChange={(e) => setAdresse(e.target.value)}
                        required
                        style={{ padding: "8px" }}
                    />

                    <select
                        value={secteur}
                        onChange={(e) => setSecteur(e.target.value)}
                        required
                        disabled={isEditingFrozen}
                        style={{ padding: "8px" }}
                    >
                        <option value="">-- Choisir un secteur actif --</option>
                        {secteurs.map((s) => (
                            <option key={s._id} value={s._id}>
                                {s.code} - {s.libelle}
                            </option>
                        ))}
                    </select>

                    <MapPicker
                        coordinates={coordinates}
                        onChange={setCoordinates}
                        disabled={isEditingFrozen}
                    />

                    <div style={{ display: "flex", gap: "8px" }}>
                        <button type="submit" disabled={submitting} style={{ padding: "10px 16px", cursor: "pointer" }}>
                            {submitting ? "Enregistrement..." : editingId ? "Mettre à jour" : "Créer le site"}
                        </button>
                        {editingId && (
                            <button type="button" onClick={resetForm} style={{ padding: "10px 16px", cursor: "pointer" }}>
                                Annuler
                            </button>
                        )}
                    </div>
                </form>

                <div>
                    <h3>Carte de mes sites</h3>
                    <div style={{ height: "300px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1", marginBottom: "16px" }}>
                        <MapContainer center={[33.5731, -7.5898]} zoom={11} style={{ height: "100%", width: "100%" }}>
                            <TileLayer
                                attribution="&copy; OpenStreetMap contributors"
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {sites.map((s) => (
                                <Marker key={s._id} position={[s.location.coordinates[1], s.location.coordinates[0]]}>
                                    <Popup>
                                        <strong>{s.nom}</strong>
                                        <br />
                                        {s.adresse}
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>

                    {loading ? (
                        <p>Chargement...</p>
                    ) : sites.length === 0 ? (
                        <p>Aucun site enregistré.</p>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {sites.map((s) => {
                                const frozen = frozenSiteIds.has(s._id)
                                return (
                                    <div key={s._id} style={{ padding: "12px", border: "1px solid #e2e8f0", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <div>
                                            <strong>{s.nom}</strong> {frozen && <span style={{ fontSize: "12px", color: "#b45309" }}>(Figé)</span>}
                                            <div style={{ fontSize: "14px", color: "#475569" }}>{s.adresse}</div>
                                            <div style={{ fontSize: "13px", color: "#64748b" }}>
                                                Secteur : {s.secteur?.libelle} | [{s.location.coordinates[0]}, {s.location.coordinates[1]}]
                                            </div>
                                        </div>
                                        <button onClick={() => handleEdit(s)} style={{ padding: "6px 12px", cursor: "pointer" }}>
                                            Modifier
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}