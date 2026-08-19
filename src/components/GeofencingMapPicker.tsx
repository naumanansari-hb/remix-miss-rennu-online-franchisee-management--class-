import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { RotateCw, Search, MapPin, Loader2 } from 'lucide-react';
import { GeolocationData } from '../types';

interface GeofencingMapPickerProps {
  geolocation: GeolocationData;
  onChange: (geo: GeolocationData) => void;
  onInheritFromFranchise?: () => void;
  franchiseName?: string;
}

// Custom Blue Pin Icon matching screenshot
const createCustomMarkerIcon = () => {
  return L.divIcon({
    levelName: 'custom-map-pin',
    html: `
      <div style="position: relative; width: 32px; height: 42px; display: flex; align-items: center; justify-content: center; transform: translate(-50%, -100%);">
        <svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
          <path d="M16 0C7.16344 0 0 7.16344 0 16C0 26.25 16 42 16 42C16 42 32 26.25 32 16C32 7.16344 24.8366 0 16 0Z" fill="#0077c8"/>
          <circle cx="16" cy="15" r="6" fill="white"/>
        </svg>
      </div>
    `,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
  });
};

export const GeofencingMapPicker: React.FC<GeofencingMapPickerProps> = ({
  geolocation,
  onChange,
  onInheritFromFranchise,
  franchiseName,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);

  const [searchAddress, setSearchAddress] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const { latitude, longitude, radius, address } = geolocation;

  // Reverse geocode to get human-readable location address string
  const reverseGeocode = async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.display_name) {
          onChange({
            latitude: lat,
            longitude: lon,
            radius,
            address: data.display_name,
          });
        }
      }
    } catch {
      // Ignore network failures gracefully
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) return; // already initialized

    const initialLat = latitude || 37.775922;
    const initialLng = longitude || -122.412415;
    const initialRadius = radius || 50;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 17,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    const marker = L.marker([initialLat, initialLng], {
      icon: createCustomMarkerIcon(),
      draggable: true,
    }).addTo(map);

    const circle = L.circle([initialLat, initialLng], {
      radius: initialRadius,
      color: '#0054a6',
      weight: 2,
      fillColor: '#0077c8',
      fillOpacity: 0.25,
    }).addTo(map);

    // Click on map to reposition pin & circle
    map.on('click', (e: L.LeafletMouseEvent) => {
      const newLat = Number(e.latlng.lat.toFixed(6));
      const newLng = Number(e.latlng.lng.toFixed(6));
      marker.setLatLng([newLat, newLng]);
      circle.setLatLng([newLat, newLng]);
      onChange({
        latitude: newLat,
        longitude: newLng,
        radius,
        address,
      });
      reverseGeocode(newLat, newLng);
    });

    // Drag marker to reposition
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      const newLat = Number(pos.lat.toFixed(6));
      const newLng = Number(pos.lng.toFixed(6));
      circle.setLatLng([newLat, newLng]);
      onChange({
        latitude: newLat,
        longitude: newLng,
        radius,
        address,
      });
      reverseGeocode(newLat, newLng);
    });

    mapRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    // Force map to invalidate size once rendered
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, []);

  // Update map view and markers when props change externally
  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !circleRef.current) return;

    const currentPos = markerRef.current.getLatLng();
    const latDiff = Math.abs(currentPos.lat - latitude);
    const lngDiff = Math.abs(currentPos.lng - longitude);

    if (latDiff > 0.00001 || lngDiff > 0.00001) {
      markerRef.current.setLatLng([latitude, longitude]);
      circleRef.current.setLatLng([latitude, longitude]);
      mapRef.current.panTo([latitude, longitude], { animate: true });
    }

    if (circleRef.current.getRadius() !== radius) {
      circleRef.current.setRadius(radius);
    }
  }, [latitude, longitude, radius]);

  // Handle Search using Nominatim OpenStreetMap API
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchAddress.trim()) return;

    setIsSearching(true);
    setSearchError('');

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchAddress.trim()
        )}&limit=1`
      );
      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      if (data && data.length > 0) {
        const item = data[0];
        const newLat = Number(parseFloat(item.lat).toFixed(6));
        const newLon = Number(parseFloat(item.lon).toFixed(6));
        const newAddress = item.display_name || searchAddress.trim();

        onChange({
          latitude: newLat,
          longitude: newLon,
          radius: radius || 50,
          address: newAddress,
        });

        if (mapRef.current && markerRef.current && circleRef.current) {
          markerRef.current.setLatLng([newLat, newLon]);
          circleRef.current.setLatLng([newLat, newLon]);
          circleRef.current.setRadius(radius || 50);
          mapRef.current.setView([newLat, newLon], 17);
        }
      } else {
        setSearchError('No matching location found. Please try a different address or click on the map.');
      }
    } catch {
      setSearchError('Unable to connect to OpenStreetMap Geocoding API. You can manually enter Lat/Long or click on the map.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleLatChange = (val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num)) {
      onChange({ latitude: num, longitude, radius, address });
    }
  };

  const handleLngChange = (val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num)) {
      onChange({ latitude, longitude: num, radius, address });
    }
  };

  const handleRadiusChange = (val: string) => {
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0) {
      onChange({ latitude, longitude, radius: num, address });
    }
  };

  return (
    <div className="space-y-2.5 w-full">
      {/* Header Label */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-[#333333] font-medium text-xs">
            Geofencing Area <span className="text-red-500">*</span>
          </span>
        </div>
      </div>

      {/* Address Search Bar matching screenshot */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search address..."
            className="w-full px-3 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] placeholder-gray-400 transition-colors"
          />
        </div>
        <button
          type="button"
          onClick={() => handleSearch()}
          disabled={isSearching}
          className="px-5 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white font-medium text-xs rounded-xs transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-70 cursor-pointer shadow-2xs"
        >
          {isSearching ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
          <span>Search</span>
        </button>
      </div>

      {searchError && (
        <p className="text-[11px] text-amber-600 bg-amber-50 px-2 py-1 border border-amber-200 rounded-xs">
          {searchError}
        </p>
      )}

      {/* Leaflet OpenStreetMap Container */}
      <div className="relative border border-[#cbd5e1] rounded-xs overflow-hidden shadow-xs bg-gray-100">
        <div
          ref={mapContainerRef}
          className="w-full h-72 sm:h-80 z-0 cursor-crosshair"
          style={{ minHeight: '280px' }}
        />

        {/* Small floating tip on bottom left */}
        <div className="absolute bottom-2 left-2 z-[400] bg-white/90 backdrop-blur-xs px-2 py-1 rounded text-[10px] text-gray-600 border border-gray-200 shadow-xs pointer-events-none flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#0054a6]" />
          <span>Click on map or drag the blue pin to reposition</span>
        </div>
      </div>

      {/* Latitude, Longitude, Radius inputs matching screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-1">
        <div>
          <label className="block text-[11px] text-gray-500 mb-0.5">Latitude</label>
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => handleLatChange(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] text-[#1e293b] font-mono"
            placeholder="37.775922"
          />
        </div>
        <div>
          <label className="block text-[11px] text-gray-500 mb-0.5">Longitude</label>
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => handleLngChange(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] text-[#1e293b] font-mono"
            placeholder="-122.412415"
          />
        </div>
        <div>
          <label className="block text-[11px] text-gray-500 mb-0.5">Radius (meters)</label>
          <input
            type="number"
            min="10"
            max="5000"
            step="5"
            value={radius}
            onChange={(e) => handleRadiusChange(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] text-[#1e293b] font-mono"
            placeholder="50"
          />
        </div>
      </div>

      {/* Location text matching screenshot */}
      <div className="text-[11.5px] text-[#475569] leading-relaxed pt-1 break-words">
        <span className="font-semibold text-[#1e293b]">Location:</span>{' '}
        {address || `${latitude}, ${longitude} (Within ${radius}m radius)`}
      </div>
    </div>
  );
};
