import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from "react-leaflet"
import L from "leaflet"
import api from "../../services/api.js"
import { useAuth } from "../../context/AuthContext.jsx"
import StatusBadge from "../../components/StatusBadge.jsx"

const techIcon = L.divIcon({
    className: "",
    html: `<div style="width:16px;height:16px;border-radius:9999px;background:#A855F7;border:3px solid #FFFFFF;box-shadow:0 0 12px rgba(168,85,247,0.9);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
})

function ManualPositionPicker({ onSelect }) {
    useMapEvents({
        click(e) {
            onSelect([
                Number(e.latlng.lng.toFixed(6)),
                Number(e.latlng.lat.toFixed(6))
            ])
        }
    })
    return null
}

export default function ProximitePage() {
    const { user, setUser } = useAuth()
    const navigate = useNavigate()

    const [disponible, setDisponible] = useState(Boolean(user?.disponible))
    const [coords, setCoords] = useState(user?.location?.coordinates || [-7.5898, 33.5731])
    const [rayon, setRayon] = useState(5)
    const [proches, setProches] = useState([])
    const [hasSearched, setHasSearched] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [claimingId, setClaimingId] = useState(null)

    const savePosition = async (newCoords) => {
        setError("")
        setMessage("")
        try {
            const { data } = await api.patch("/techniciens/me/position", {
                location: { type: "Point", coordinates: newCoords }
            })
            setCoords(data.location.coordinates)
            setUser((prev) => ({ ...prev, location: data.location, positionUpdatedAt: data.positionUpdatedAt }))
            setMessage("Position enregistrée")
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de la mise à jour de la position")
        }
    }

    const handleGps = () => {
        setError("")
        if (!navigator.geolocation) {
            setError("Géolocalisation non supportée. Cliquez sur la carte pour définir votre position.")
            return
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                savePosition([
                    Number(pos.coords.longitude.toFixed(6)),
                    Number(pos.coords.latitude.toFixed(6))
                ])
            },
            () => {
                setError("Accès GPS refusé. Cliquez manuellement sur la carte pour définir votre position.")
            }
        )
    }

    const handleToggleDispo = async () => {
        setError("")
        setMessage("")
        try {
            const nextVal = !disponible
            const { data } = await api.patch("/techniciens/me/disponibilite", { disponible: nextVal })
            setDisponible(data.disponible)
            setUser((prev) => ({ ...prev, disponible: data.disponible }))
            if (!data.disponible) {
                setProches([])
                setHasSearched(false)
            }
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du changement de disponibilité")
        }
    }

    const searchProches = async () => {
        setLoading(true)
        setError("")
        setMessage("")
        try {
            const { data } = await api.get(`/interventions/proches?rayon=${rayon}`)
            setProches(data)
            setHasSearched(true)
        } catch (err) {
            setProches([])
            setHasSearched(true)
            setError(err.response?.data?.message || "Impossible de rechercher les interventions")
        } finally {
            setLoading(false)
        }
    }

    const handleClaim = async (id) => {
        setError("")
        setMessage("")
        setClaimingId(id)
        try {
            await api.patch(`/interventions/${id}/prise-en-charge`, { rayon })
            setMessage("Intervention prise en charge !")
            navigate("/technicien/missions")
        } catch (err) {
            setError(err.response?.data?.message || "Cette intervention n'est plus disponible")
            searchProches()
        } finally {
            setClaimingId(null)
        }
    }

    const center = [coords[1], coords[0]]

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-lg font-semibold text-white">Interventions à proximité</h1>
                    <p className="text-xs text-zinc-400 mt-1">
                        Sélectionnez votre rayon (0.1 km — 50 km) puis cliquez sur Rechercher · Cliquez sur la carte pour ajuster votre position
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={handleToggleDispo}
                        className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                            disponible
                                ? "bg-emerald-950/70 text-emerald-400 border-emerald-700/50"
                                : "bg-[#09090B] text-zinc-400 border-[#27272A] hover:text-zinc-200"
                        }`}
                    >
                        {disponible ? "● Disponible" : "○ Indisponible"}
                    </button>

                    <div className="flex items-center gap-2.5 bg-[#09090B] border border-[#27272A] rounded-xl px-3.5 py-2">
                        <span className="text-xs text-zinc-300 font-medium whitespace-nowrap">Rayon : {rayon} km</span>
                        <input
                            type="range"
                            min="0.1"
                            max="50"
                            step="0.5"
                            value={rayon}
                            onChange={(e) => setRayon(Number(e.target.value))}
                            className="accent-[#8B5CF6] w-28 cursor-pointer"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={searchProches}
                        disabled={!disponible || loading}
                        className="px-4 py-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium transition cursor-pointer disabled:opacity-40"
                    >
                        {loading ? "Recherche..." : "Rechercher"}
                    </button>

                    <button
                        type="button"
                        onClick={handleGps}
                        className="px-3.5 py-2 rounded-xl bg-[#27272A] hover:bg-zinc-700 text-zinc-100 text-xs font-medium transition cursor-pointer"
                    >
                        Ma position GPS
                    </button>
                </div>
            </div>

            {error && <div className="px-4 py-3 rounded-xl bg-rose-950/70 text-rose-400 border border-rose-800/50 text-sm">{error}</div>}
            {message && <div className="px-4 py-3 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-800/50 text-sm">{message}</div>}

            <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                    {!disponible ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                            Passez en statut <strong className="text-white">Disponible</strong>, choisissez un rayon puis cliquez sur <strong className="text-[#A855F7]">Rechercher</strong>.
                        </div>
                    ) : loading ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                            Recherche des interventions dans un rayon de {rayon} km...
                        </div>
                    ) : !hasSearched ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-1.5 text-sm text-zinc-400">
                            <p className="text-white font-medium">Prêt pour la recherche</p>
                            <p>Ajustez le rayon ({rayon} km) sur la carte puis cliquez sur <strong className="text-[#A855F7]">Rechercher</strong>.</p>
                        </div>
                    ) : proches.length === 0 ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                            Aucune intervention disponible dans ce rayon.
                        </div>
                    ) : (
                        proches.map((item) => (
                            <div key={item._id} className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3 hover:border-[#7C3AED]/50 transition">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#7C3AED]/30 text-[#C4B5FD] border border-[#7C3AED]/50">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                                        À {item.distanceKm} km
                                    </span>
                                    <StatusBadge statut="a_prendre_en_charge" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-white">{item.titre} · {item.site}</h3>
                                    <p className="text-xs text-zinc-400 mt-1">{item.secteur?.libelle}</p>
                                </div>
                                <div className="flex justify-end pt-1">
                                    <button
                                        type="button"
                                        onClick={() => handleClaim(item._id)}
                                        disabled={claimingId === item._id}
                                        className="px-4 py-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
                                    >
                                        {claimingId === item._id ? "Prise en charge..." : "Prendre en charge"}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="lg:col-span-7 relative h-[480px] rounded-2xl overflow-hidden border border-[#27272A]">
                    <div className="absolute top-3 left-3 z-[400] px-3 py-1.5 rounded-lg bg-[#09090B]/90 border border-[#7C3AED]/60 text-xs text-zinc-200 backdrop-blur-sm">
                        Rayon de recherche : <span className="font-semibold text-white">{rayon} km</span>
                    </div>

                    <MapContainer center={center} zoom={11} className="h-full w-full">
                        <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <ManualPositionPicker onSelect={savePosition} />
                        <Circle
                            center={center}
                            radius={rayon * 1000}
                            pathOptions={{ color: "#A855F7", fillColor: "#7C3AED", fillOpacity: 0.16, dashArray: "6 6", weight: 2 }}
                        />
                        <Marker position={center} icon={techIcon}>
                            <Popup>Ma position actuelle</Popup>
                        </Marker>
                    </MapContainer>
                </div>
            </div>
        </div>
    )
}