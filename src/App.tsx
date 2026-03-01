import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Checkout from './pages/Checkout';

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (currentPath.startsWith('/checkout/')) {
    return <Checkout />;
  }

  return <Home />;
}

export default App;
