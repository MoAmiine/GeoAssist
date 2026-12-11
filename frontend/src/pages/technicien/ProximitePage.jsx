import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from "react-leaflet"
import api from "../../services/api.js"
import { useAuth } from "../../context/AuthContext.jsx"
import StatusBadge from "../../components/StatusBadge.jsx"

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
    const [rayon, setRayon] = useState(10)
    const [proches, setProches] = useState([])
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
            setError(err.response?.data?.message || "Erreur mise à jour position")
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
                setError("GPS refusé par le navigateur. Cliquez manuellement sur la carte.")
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
        } catch (err) {
            setError(err.response?.data?.message || "Erreur changement disponibilité")
        }
    }

    const searchProches = async () => {
        setLoading(true)
        setError("")
        try {
            const { data } = await api.get(`/interventions/proches?rayon=${rayon}`)
            setProches(data)
        } catch (err) {
            setProches([])
            setError(err.response?.data?.message || "Impossible de rechercher les interventions")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (disponible && user?.location?.coordinates?.length === 2) {
            searchProches()
        }
    }, [disponible, rayon, coords[0], coords[1]])

    const handleClaim = async (id) => {
        setError("")
        setMessage("")
        setClaimingId(id)
        try {
            await api.patch(`/interventions/${id}/prise-en-charge`, { rayon })
            setMessage("Intervention prise en charge !")
            navigate("/technicien/missions")
        } catch (err) {
            setError(err.response?.data?.message || "Conflit lors de la prise en charge (409)")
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
                    <h1 className="text-lg font-semibold text-white">Interventions à proximité ($geoNear · Max 5 résultats)</h1>
                    <p className="text-xs text-zinc-400 mt-1">
                        Position : [{coords[0]}, {coords[1]}] · Cliquer sur la carte pour ajuster manuellement
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={handleToggleDispo}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                            disponible
                                ? "bg-emerald-950/70 text-emerald-400 border-emerald-700/50"
                                : "bg-zinc-900 text-zinc-400 border-[#27272A]"
                        }`}
                    >
                        {disponible ? "● Disponible" : "○ Indisponible"}
                    </button>

                    <div className="flex items-center gap-2 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-1.5">
                        <span className="text-xs text-zinc-400">Rayon : {rayon} km</span>
                        <input
                            type="range"
                            min="0.1"
                            max="50"
                            step="0.5"
                            value={rayon}
                            onChange={(e) => setRayon(Number(e.target.value))}
                            className="accent-[#8B5CF6] w-28"
                        />
                    </div>

                    <button
                        onClick={handleGps}
                        className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium cursor-pointer"
                    >
                        Actualiser GPS
                    </button>
                </div>
            </div>

            {error && <div className="px-4 py-3 rounded-xl bg-rose-950/70 text-rose-400 border border-rose-800/50 text-sm">{error}</div>}
            {message && <div className="px-4 py-3 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-800/50 text-sm">{message}</div>}

            <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                    {!disponible ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                            Passez en statut <strong>Disponible</strong> pour rechercher les interventions proches.
                        </div>
                    ) : loading ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">Recherche en cours...</div>
                    ) : proches.length === 0 ? (
                        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 text-sm text-zinc-400">
                            Aucune intervention ouverte dans un rayon de {rayon} km.
                        </div>
                    ) : (
                        proches.map((item) => (
                            <div key={item._id} className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#7C3AED]/30 text-[#C4B5FD] border border-[#7C3AED]/50">
                                        À {item.distanceKm} km
                                    </span>
                                    <StatusBadge statut="a_prendre_en_charge" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-white">{item.titre} · {item.site}</h3>
                                    <p className="text-xs text-zinc-400 mt-1">{item.secteur?.libelle}</p>
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        onClick={() => handleClaim(item._id)}
                                        disabled={claimingId === item._id}
                                        className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                                    >
                                        {claimingId === item._id ? "Prise en charge..." : "Prendre en charge"}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="lg:col-span-7 h-[460px] rounded-2xl overflow-hidden border border-[#27272A]">
                    <MapContainer center={center} zoom={11} className="h-full w-full">
                        <TileLayer attribution="&copy; CARTO" url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                        <ManualPositionPicker onSelect={savePosition} />
                        <Circle
                            center={center}
                            radius={rayon * 1000}
                            pathOptions={{ color: "#A855F7", fillColor: "#7C3AED", fillOpacity: 0.15, dashArray: "6 6" }}
                        />
                        <Marker position={center}>
                            <Popup>Ma position [{coords[0]}, {coords[1]}]</Popup>
                        </Marker>
                    </MapContainer>
                </div>
            </div>
        </div>
    )
}