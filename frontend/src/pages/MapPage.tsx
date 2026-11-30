import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Mountain, ArrowRight, Compass } from 'lucide-react';
import { useDestinations } from '../hooks/useDestinations';
import { formatElevation } from '../utils/formatters';

// Fix standard Leaflet default marker icons for bundlers
const customMarkerIcon = (color: string) =>
  new L.DivIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
        <div style="background-color: white; width: 8px; height: 8px; border-radius: 50%;"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

export function MapPage() {
  const { destinations, loading } = useDestinations({ limit: 50 });
  const [selectedState, setSelectedState] = useState('');

  const filtered = selectedState
    ? destinations.filter(d => d.state === selectedState)
    : destinations;

  const getStateColor = (state: string) => {
    if (state === 'Uttarakhand') return '#3B82F6';
    if (state === 'Himachal Pradesh') return '#14B8A6';
    return '#F59E0B'; // Jammu & Kashmir
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 mb-1">
            <Compass className="w-3.5 h-3.5" />
            Geospatial Intelligence
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Interactive Himalayan Destination Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Click any pin to inspect elevation, region, and launch the real-time condition dashboard.
          </p>
        </div>

        {/* State filter buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSelectedState('')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              !selectedState ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            All (29)
          </button>
          <button
            onClick={() => setSelectedState('Uttarakhand')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedState === 'Uttarakhand' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            Uttarakhand
          </button>
          <button
            onClick={() => setSelectedState('Himachal Pradesh')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedState === 'Himachal Pradesh' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            Himachal
          </button>
          <button
            onClick={() => setSelectedState('Jammu & Kashmir')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedState === 'Jammu & Kashmir' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            J&K
          </button>
        </div>
      </div>

      {/* Map Canvas Container */}
      <div className="h-[600px] w-full rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs relative">
        <MapContainer
          center={[32.0, 77.0]}
          zoom={7}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filtered.map(dest => (
            <Marker
              key={dest.id}
              position={[dest.latitude, dest.longitude]}
              icon={customMarkerIcon(getStateColor(dest.state))}
            >
              <Popup className="custom-destination-popup">
                <div className="p-1 space-y-2 text-slate-900 min-w-[200px]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                      {dest.state} • {dest.region}
                    </span>
                    <h4 className="text-base font-bold text-slate-900">{dest.name}</h4>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {dest.short_description}
                  </p>
                  <div className="text-xs font-bold text-teal-600">
                    Elevation: {formatElevation(dest.elevation_meters)}
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <Link
                      to={`/destination/${dest.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      Open Live Intelligence Dashboard
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
