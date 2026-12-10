import { useCallback, useState } from 'react';
import { Ghost } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthView from './components/AuthView';
import Dashboard from './components/Dashboard';

function AppContent() {
  const { user, loading } = useAuth();
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  }, []);

  if (loading) {
    return (
      <div className="splash-screen">
        <div className="splash-card">
          <Ghost size={28} className="splash-icon" />
          <span>Loading Ghost Paper...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {user ? <Dashboard onNotify={notify} /> : <AuthView onNotify={notify} />}
      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
