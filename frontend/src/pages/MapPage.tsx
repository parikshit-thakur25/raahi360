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
  const { destinations, loading } = useDestinations({ limit: 100 });
  const [selectedState, setSelectedState] = useState('');

  const filtered = selectedState
    ? destinations.filter(d => d.state === selectedState)
    : destinations;

  // Extract all unique states from destinations
  const availableStates = Array.from(new Set(destinations.map(d => d.state))).sort();

  const getStateColor = (state: string) => {
    switch (state) {
      case 'Uttarakhand': return '#3B82F6';
      case 'Himachal Pradesh': return '#0EA5E9';
      case 'Jammu & Kashmir': return '#6366F1';
      case 'Ladakh': return '#8B5CF6';
      case 'Rajasthan': return '#F59E0B';
      case 'Goa': return '#10B981';
      case 'Kerala': return '#059669';
      case 'Karnataka': return '#14B8A6';
      case 'Tamil Nadu': return '#0D9488';
      case 'Maharashtra': return '#EA580C';
      case 'Uttar Pradesh': return '#E11D48';
      case 'Punjab': return '#D97706';
      case 'West Bengal': return '#9333EA';
      case 'Sikkim': return '#7C3AED';
      case 'Meghalaya': return '#2563EB';
      case 'Andaman & Nicobar': return '#06B6D4';
      default: return '#3B82F6';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 mb-1">
            <Compass className="w-3.5 h-3.5" />
            Geospatial Intelligence
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Interactive Pan-India Destination Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Click any pin across India to inspect elevation, region, and launch the real-time condition dashboard.
          </p>
        </div>

        {/* State filter selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="state-filter" className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
            Filter Region:
          </label>
          <select
            id="state-filter"
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Regions ({destinations.length} Destinations)</option>
            {availableStates.map(st => (
              <option key={st} value={st}>
                {st} ({destinations.filter(d => d.state === st).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Map Canvas Container */}
      <div className="h-[650px] w-full rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs relative">
        <MapContainer
          center={[22.5, 79.5]}
          zoom={5}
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
