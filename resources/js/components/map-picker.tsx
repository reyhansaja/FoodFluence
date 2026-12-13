import type { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
    CircleMarker,
    MapContainer,
    TileLayer,
    useMapEvents,
} from 'react-leaflet';

export type MapPickerProps = {
    latitude: number;
    longitude: number;
    onChange: (latitude: number, longitude: number) => void;
};

function ClickHandler({ onChange }: Pick<MapPickerProps, 'onChange'>) {
    useMapEvents({
        click(event) {
            onChange(
                Number(event.latlng.lat.toFixed(6)),
                Number(event.latlng.lng.toFixed(6)),
            );
        },
    });

    return null;
}

export default function MapPicker({
    latitude,
    longitude,
    onChange,
}: MapPickerProps) {
    const center: LatLngExpression = [latitude, longitude];

    return (
        <div className="h-64 w-full overflow-hidden rounded-xl border border-[#E2E8F0]">
            <MapContainer
                center={center}
                zoom={12}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <ClickHandler onChange={onChange} />
                <CircleMarker
                    center={center}
                    radius={10}
                    pathOptions={{
                        color: '#059669',
                        fillColor: '#059669',
                        fillOpacity: 0.6,
                    }}
                />
            </MapContainer>
        </div>
    );
}
