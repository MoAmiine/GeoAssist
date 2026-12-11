import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import api from "../services/api.js"

const STEPS = [
    { key: "a_prendre_en_charge", label: "À prendre en charge" },
    { key: "affectee", label: "Affectée" },
    { key: "en_cours", label: "En cours" },
    { key: "terminee", label: "Terminée" }
]

export default function InterventionDetailPage() {
    const { id } = useParams()
    const [intervention, setIntervention] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [texte, setTexte] = useState("")
    const [noteMsg, setNoteMsg] = useState("")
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
        setNoteMsg("")
        setSubmitting(true)
        try {
            await api.post(`/interventions/${id}/notes`, { texte })
            setTexte("")
            setNoteMsg("Note ajoutée")
            await loadDetail()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur ajout de note")
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <p style={{ padding: "24px" }}>Chargement...</p>
    if (error && !intervention) return <p style={{ padding: "24px", color: "#dc2626" }}>{error}</p>
    if (!intervention) return null

    const currentStepIndex = STEPS.findIndex((s) => s.key === intervention.statut)
    const isClosed = intervention.statut === "terminee"

    return (
        <div style={{ maxWidth: "900px", margin: "24px auto", padding: "0 16px" }}>
            <Link to={-1} style={{ display: "inline-block", marginBottom: "12px" }}>← Retour</Link>
            <h2>{intervention.titre}</h2>
            <p>{intervention.description}</p>
            <p style={{ color: "#475569" }}>
                Site : <strong>{intervention.site?.nom}</strong> ({intervention.site?.adresse}) | Secteur : <strong>{intervention.secteur?.libelle}</strong>
            </p>
            {intervention.technicien && (
                <p style={{ color: "#475569" }}>Technicien affecté : <strong>{intervention.technicien.nom}</strong></p>
            )}

            {error && <p style={{ color: "#dc2626", background: "#fee2e2", padding: "10px", borderRadius: "6px" }}>{error}</p>}
            {noteMsg && <p style={{ color: "#15803d", background: "#dcfce7", padding: "10px", borderRadius: "6px" }}>{noteMsg}</p>}

            <h3>Progression</h3>
            <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
                {STEPS.map((step, idx) => {
                    const active = idx <= currentStepIndex
                    return (
                        <div
                            key={step.key}
                            style={{
                                flex: 1,
                                padding: "10px",
                                textAlign: "center",
                                borderRadius: "6px",
                                background: active ? "#1e293b" : "#e2e8f0",
                                color: active ? "#fff" : "#64748b",
                                fontWeight: active ? "bold" : "normal"
                            }}
                        >
                            {step.label}
                        </div>
                    )
                })}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                <div>
                    <h3>Historique des statuts</h3>
                    <ul style={{ paddingLeft: "18px" }}>
                        {intervention.historique.map((h, idx) => (
                            <li key={idx} style={{ marginBottom: "8px" }}>
                                <strong>{h.statut}</strong> — {h.auteur?.nom || "Système"}
                                <br />
                                <small style={{ color: "#64748b" }}>{new Date(h.date).toLocaleString()}</small>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3>Notes ({intervention.notes.length})</h3>
                    {intervention.notes.length === 0 ? (
                        <p style={{ color: "#64748b" }}>Aucune note pour le moment.</p>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                            {intervention.notes.map((n, idx) => (
                                <div key={idx} style={{ padding: "10px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "6px" }}>
                                    <div>{n.texte}</div>
                                    <small style={{ color: "#64748b" }}>
                                        {n.auteur?.nom} — {new Date(n.date).toLocaleString()}
                                    </small>
                                </div>
                            ))}
                        </div>
                    )}

                    {isClosed ? (
                        <p style={{ color: "#b45309" }}>Intervention clôturée : ajout de note désactivé.</p>
                    ) : (
                        <form onSubmit={handleAddNote} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            <textarea
                                placeholder="Ajouter une observation (1 à 1000 caractères)"
                                value={texte}
                                onChange={(e) => setTexte(e.target.value)}
                                maxLength={1000}
                                rows={3}
                                required
                                style={{ padding: "8px" }}
                            />
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <small style={{ color: "#64748b" }}>{texte.length} / 1000</small>
                                <button type="submit" disabled={submitting || texte.trim().length === 0} style={{ padding: "8px 14px", cursor: "pointer" }}>
                                    {submitting ? "Envoi..." : "Ajouter la note"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}