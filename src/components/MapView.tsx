import { useState, useEffect } from 'react';
import { MapPin, AlertCircle, Navigation } from 'lucide-react';
import { supabase, Incident } from '../lib/supabase';

export default function MapView() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [centerLat, setCenterLat] = useState(40.7128);
  const [centerLng, setCenterLng] = useState(-74.006);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('incidents')
        .select('*')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setIncidents(data || []);

      if (data && data.length > 0) {
        const avgLat = data.reduce((sum, inc) => sum + (inc.latitude || 0), 0) / data.length;
        const avgLng = data.reduce((sum, inc) => sum + (inc.longitude || 0), 0) / data.length;
        setCenterLat(avgLat);
        setCenterLng(avgLng);
      }

      setError(null);
    } catch (err) {
      setError('Failed to load incidents');
      console.error('Error fetching incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-600';
      case 'medium':
        return 'bg-orange-500';
      case 'low':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatCategory = (category: string) => {
    return category
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const openInMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2 text-red-800">
        <AlertCircle className="w-5 h-5" />
        <span>{error}</span>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p className="text-gray-600">No incidents with location data available.</p>
        <p className="text-sm text-gray-500 mt-2">Incidents need latitude and longitude coordinates to appear on the map.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Incident Map View</h2>
          <span className="text-sm text-gray-600">{incidents.length} incidents with locations</span>
        </div>

        <div className="bg-gray-100 rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-700 flex items-center gap-2">
            <Navigation className="w-4 h-4" />
            Map center: {centerLat.toFixed(4)}, {centerLng.toFixed(4)}
          </p>
          <p className="text-xs text-gray-600 mt-2">
            For full interactive map functionality, integrate with Google Maps, Mapbox, or Leaflet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedIncident?.id === incident.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedIncident(incident)}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-8 h-8 rounded-full ${getSeverityColor(incident.severity)} flex items-center justify-center flex-shrink-0`}>
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 mb-1 truncate">{incident.title}</h3>
                  <p className="text-xs text-gray-600">{formatCategory(incident.category)}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <p className="text-gray-700 line-clamp-2">{incident.description}</p>
                <p className="text-gray-600 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {incident.location_name}
                </p>
                <p className="text-xs text-gray-500">
                  {incident.latitude?.toFixed(6)}, {incident.longitude?.toFixed(6)}
                </p>
                <p className="text-xs text-gray-500">{formatDate(incident.incident_date)}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (incident.latitude && incident.longitude) {
                    openInMaps(incident.latitude, incident.longitude);
                  }
                }}
                className="mt-3 w-full bg-blue-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                Open in Maps
              </button>
            </div>
          ))}
        </div>
      </div>

      {selectedIncident && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Selected Incident Details</h3>

          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-600">Title:</span>
              <p className="text-gray-800">{selectedIncident.title}</p>
            </div>

            <div>
              <span className="text-sm font-medium text-gray-600">Description:</span>
              <p className="text-gray-800">{selectedIncident.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-600">Category:</span>
                <p className="text-gray-800">{formatCategory(selectedIncident.category)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-600">Severity:</span>
                <p className={`font-medium ${
                  selectedIncident.severity === 'high' ? 'text-red-600' :
                  selectedIncident.severity === 'medium' ? 'text-orange-600' :
                  'text-yellow-600'
                }`}>
                  {selectedIncident.severity.toUpperCase()}
                </p>
              </div>
            </div>

            <div>
              <span className="text-sm font-medium text-gray-600">Location:</span>
              <p className="text-gray-800">{selectedIncident.location_name}</p>
              <p className="text-sm text-gray-600">
                Coordinates: {selectedIncident.latitude?.toFixed(6)}, {selectedIncident.longitude?.toFixed(6)}
              </p>
            </div>

            <div>
              <span className="text-sm font-medium text-gray-600">Incident Date:</span>
              <p className="text-gray-800">{formatDate(selectedIncident.incident_date)}</p>
            </div>

            {selectedIncident.reporter_name && (
              <div>
                <span className="text-sm font-medium text-gray-600">Reported by:</span>
                <p className="text-gray-800">
                  {selectedIncident.reporter_name}
                  {selectedIncident.reporter_contact && ` (${selectedIncident.reporter_contact})`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
