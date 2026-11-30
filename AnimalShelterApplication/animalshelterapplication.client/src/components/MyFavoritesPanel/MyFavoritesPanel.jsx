
import './MyFavoritesPanel.css';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { getMyFavoriteAnimals, removeFavoriteAnimal } from '../../services/FavoriteAnimalsService';
import { Star } from 'lucide-react';

// this panel is shown inside the clerk account popup so the user is always signed in here
function MyFavoritesPanel() {

    const { getToken } = useAuth();

    const [favoriteAnimals, setFavoriteAnimals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // runs when the panel first appears and loads the favorite animals from our server
    useEffect(() => {
        async function fetchFavoriteAnimals() {
            try {
                setLoading(true);
                setError(null);

                // the token proves who the user is to our server
                const token = await getToken();

                const data = await getMyFavoriteAnimals(token);

                setFavoriteAnimals(data);
            } catch (error) {
                console.error(error);
                setError('Unable to load your favorite animals. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        fetchFavoriteAnimals();
    }, []);

    // removes an animal from the user's favorites
    async function handleRemoveFavorite(animalId) {
        try {
            setError(null);

            // get a token so the server knows which user is removing the favorite
            const token = await getToken();

            await removeFavoriteAnimal(animalId, token);

            // remove the animal from the displayed list
            setFavoriteAnimals(previousFavorites =>
                previousFavorites.filter(animal => animal.id !== animalId)
            );
            window.dispatchEvent(new Event('favorites-updated'));
        } catch (error) {
            console.error(error);
            setError('Unable to remove this animal from your favorites. Please try again.');
        }
    }

    return (

        <div className="my-favorites-panel">

            <h2 className="favorites-title">My Favorite Animals</h2>

            {loading ? (
                <p>Loading your favorite animals...</p>
            ) : error && favoriteAnimals.length === 0 ? (
                <p className="favorites-error">{error}</p>
            ) : favoriteAnimals.length === 0 ? (
                <p>You have not favorited any animals yet. Visit the Adopt page to meet our animals.</p>
            ) : (

                <div className="favorite-list">

                    {favoriteAnimals.map(animal => (

                        <div className="favorite-card" key={animal.id}>

                            <div className="favorite-card-image">

                                <img
                                    src={animal.imageUrl || '/images/animal-placeholder.png'}
                                    alt={animal.name}
                                    onError={(e) => {
                                        e.currentTarget.src = '/images/animal-placeholder.png';
                                    }}
                                />

                            </div>

                            <div className="favorite-card-content">

                                <div className="favorite-card-header">

                                    <h3>{animal.name}</h3>

                                    <button
                                        className="remove-favorite-button"
                                        onClick={() => handleRemoveFavorite(animal.id)}
                                        title="Remove from favorites"
                                        aria-label={`Remove ${animal.name} from favorites`}
                                    >
                                        <Star
                                            size={24}
                                            fill={"#E3A21A"}
                                            color={"#E3A21A"}
                                            strokeWidth={2}
                                        />
                                    </button>

                                </div>

                                <p>{animal.breed || animal.species}</p>
                                <p>Species: {animal.species}</p>
                                <p>Gender: {animal.gender}</p>
                                <p>Status: {animal.status}</p>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {error && favoriteAnimals.length > 0 && (
                <p className="favorites-error">{error}</p>
            )}

        </div>

    );
}

export default MyFavoritesPanel;
