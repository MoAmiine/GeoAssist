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
    const defaultCenter = [33.5731, -7.5898]
    const hasCoords = Array.isArray(coordinates) && coordinates.length === 2
    const position = hasCoords ? [coordinates[1], coordinates[0]] : defaultCenter

    return (
        <div>
            <div style={{ height: "280px", width: "100%", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1", opacity: disabled ? 0.75 : 1 }}>
                <MapContainer center={position} zoom={12} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                        attribution="&copy; OpenStreetMap contributors"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <ClickHandler onChange={onChange} disabled={disabled} />
                    {hasCoords && <Marker position={position} />}
                </MapContainer>
            </div>
            <small style={{ color: disabled ? "#b45309" : "#475569" }}>
                {disabled
                    ? "Position figée (site déjà signalé)"
                    : hasCoords
                        ? `Lng: ${coordinates[0]}, Lat: ${coordinates[1]} (cliquer sur la carte pour déplacer)`
                        : "Cliquer sur la carte pour choisir la position"}
            </small>
        </div>
    )
}