import React, { createContext, useContext, useState, useEffect } from 'react';

export interface LocationOrigin {
  name: string;
  latitude: number;
  longitude: number;
  isGps?: boolean;
}

export const PRESET_ORIGIN_CITIES: LocationOrigin[] = [
  { name: 'New Delhi', latitude: 28.6139, longitude: 77.2090 },
  { name: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
  { name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946 },
  { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
  { name: 'Chandigarh', latitude: 30.7333, longitude: 76.7794 },
  { name: 'Jaipur', latitude: 26.9124, longitude: 75.7873 },
  { name: 'Hyderabad', latitude: 17.3850, longitude: 78.4867 },
  { name: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
  { name: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714 },
  { name: 'Pune', latitude: 18.5204, longitude: 73.8567 },
];

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function estimateDriveHours(distanceKm: number): string {
  if (distanceKm <= 0) return 'Local';
  // Average highway transit ~55-60 km/h in Indian terrain
  const hours = Math.round((distanceKm / 55) * 10) / 10;
  if (hours < 1) return '< 1 hr drive';
  if (hours < 2) return `~${Math.round(hours * 60)} mins`;
  return `~${Math.round(hours)} hrs drive`;
}

interface LocationContextType {
  origin: LocationOrigin;
  setOrigin: (origin: LocationOrigin) => void;
  detectGpsLocation: () => Promise<boolean>;
  isDetecting: boolean;
  getDistanceTo: (destLat: number, destLon: number) => { km: number; formatted: string; driveTime: string };
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [origin, setOriginState] = useState<LocationOrigin>(() => {
    const saved = localStorage.getItem('raahi360_user_origin');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return PRESET_ORIGIN_CITIES[0]; // New Delhi
  });

  const [isDetecting, setIsDetecting] = useState(false);

  const setOrigin = (newOrigin: LocationOrigin) => {
    setOriginState(newOrigin);
    localStorage.setItem('raahi360_user_origin', JSON.stringify(newOrigin));
  };

  const detectGpsLocation = async (): Promise<boolean> => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return false;
    }

    setIsDetecting(true);
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const gpsOrigin: LocationOrigin = {
            name: 'Your GPS Location',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            isGps: true,
          };
          setOrigin(gpsOrigin);
          setIsDetecting(false);
          resolve(true);
        },
        (err) => {
          console.warn('Geolocation access denied or failed:', err);
          setIsDetecting(false);
          resolve(false);
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    });
  };

  const getDistanceTo = (destLat: number, destLon: number) => {
    const km = calculateDistanceKm(origin.latitude, origin.longitude, destLat, destLon);
    return {
      km,
      formatted: km > 0 ? `${km} km` : 'Near you',
      driveTime: estimateDriveHours(km),
    };
  };

  return (
    <LocationContext.Provider
      value={{
        origin,
        setOrigin,
        detectGpsLocation,
        isDetecting,
        getDistanceTo,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useUserLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useUserLocation must be used within a LocationProvider');
  }
  return context;
}
