import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet"

function ClickHandler({ onChange, disabled }) {
    useMapEvents({
        click(e) {
            if (!disabled) {
                onChange([
                    Number(e.latlng.lng.toFixed(6)),
                    Number(e.latlng.lat.toFixed(6))
                ])
            }
        }
    })
    return null
}

export default function MapPicker({ coordinates, onChange, disabled = false }) {
    const hasCoords = Array.isArray(coordinates) && coordinates.length === 2
    const position = hasCoords ? [coordinates[1], coordinates[0]] : [33.5731, -7.5898]

    return (
        <div className="space-y-1.5">
            <div className={`h-64 w-full rounded-lg overflow-hidden border border-[#27272A] ${disabled ? "opacity-60" : ""}`}>
                <MapContainer center={position} zoom={12} className="h-full w-full">
                    <TileLayer
                        attribution="&copy; CARTO"
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />
                    <ClickHandler onChange={onChange} disabled={disabled} />
                    {hasCoords && <Marker position={position} />}
                </MapContainer>
            </div>
            <p className={`text-xs ${disabled ? "text-amber-400" : "text-zinc-400"}`}>
                {disabled
                    ? "Position figée (site déjà signalé)"
                    : hasCoords
                        ? `[${coordinates[0]}, ${coordinates[1]}] · Cliquer sur la carte pour déplacer`
                        : "Cliquer sur la carte pour choisir la position"}
            </p>
        </div>
    )
}