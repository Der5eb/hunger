import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Share2, Check } from 'lucide-react';

// Nur auf dem Webspace gibt es Links mit Vorschau (teilen.php).
const HAS_PREVIEW = window.location.hostname === 'hunger.sebastianmeger.de';

export default function ShareButton({ title }) {
  const { slug } = useParams();
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    const url = HAS_PREVIEW ? `${window.location.origin}/rezept/${slug}` : window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {
      // Teilen abgebrochen
    }
  };

  return (
    <button onClick={handleShare} className="round-btn" title="Teilen" aria-label={shared ? 'Link kopiert' : 'Teilen'}>
      {shared ? <Check size={20} /> : <Share2 size={20} style={{ position: 'relative', left: '-1px' }} />}
    </button>
  );
}
