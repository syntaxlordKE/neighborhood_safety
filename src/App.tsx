import { useState, useEffect } from 'react';
import { Shield, AlertTriangle, List, Map, PlusCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import IncidentForm from './components/IncidentForm';
import IncidentsList from './components/IncidentsList';
import MapView from './components/MapView';
import { supabase } from './lib/supabase';

type View = 'dashboard' | 'report' | 'list' | 'map';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [dbInitialized, setDbInitialized] = useState(false);
  const [dbError, setDbError] = useState(false);

  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      const { data, error } = await supabase.from('incidents').select('id').limit(1);

      if (error) {
        if (error.message.includes('relation "incidents" does not exist')) {
          const { error: createError } = await supabase.rpc('create_incidents_table', {});
          if (createError) {
            console.error('Failed to create table:', createError);
            setDbError(true);
          }
        }
      }

      setDbInitialized(true);
    } catch (err) {
      console.error('Database initialization error:', err);
      setDbInitialized(true);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'report', label: 'Report Incident', icon: PlusCircle },
    { id: 'list', label: 'All Incidents', icon: List },
    { id: 'map', label: 'Map View', icon: Map },
  ];

  const handleReportSuccess = () => {
    setTimeout(() => {
      setCurrentView('list');
    }, 1500);
  };

  if (!dbInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Neighborhood Safety</h1>
                <p className="text-xs text-gray-600">Community Incident Reporting</p>
              </div>
            </div>

            {dbError && (
              <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-3 py-1 rounded-lg">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-sm">Database setup required</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`flex items-center gap-2 px-4 py-3 font-medium text-sm whitespace-nowrap transition-colors border-b-2 ${
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'report' && <IncidentForm onSuccess={handleReportSuccess} />}
        {currentView === 'list' && <IncidentsList />}
        {currentView === 'map' && <MapView />}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">
              <strong>Emergency?</strong> Always call 911 for immediate assistance.
            </p>
            <p className="text-xs text-gray-500">
              This platform is for reporting and tracking non-emergency neighborhood safety concerns.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
