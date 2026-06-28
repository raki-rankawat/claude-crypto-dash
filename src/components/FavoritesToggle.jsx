import { useCrypto } from '../context/CryptoContext';

const FavoritesToggle = () => {
  const { showFavorites, setShowFavorites } = useCrypto();

  return (
    <div className='controls'>
      <button
        className={`favorites-toggle${showFavorites ? ' active' : ''}`}
        onClick={() => setShowFavorites((v) => !v)}
        aria-pressed={showFavorites}
      >
        {showFavorites ? '★ Showing Favorites' : '☆ Show Favorites'}
      </button>
    </div>
  );
};

export default FavoritesToggle;
