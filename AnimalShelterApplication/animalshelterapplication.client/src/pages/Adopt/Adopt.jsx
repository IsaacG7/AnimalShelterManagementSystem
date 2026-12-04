//Made by Isaac Godsey and Alexander Livingston
import './Adopt.css';
import Card from '../../components/Card/Card';
import SearchBar from '../../components/SearchBar/SearchBar';
import AnimalModal from '../../components/AnimalModal/AnimalModal';
import AdoptionModal from '../../components/AdoptionModal/AdoptionModal';
import AnimalFilters from '../../components/AnimalFilters/AnimalFilters';
import {
    getSelectedFilters,
    filterByGender,
    filterBySpecies,
    filterByAge,
    filterBySize,
    filterByFavorite
} from '../../services/applyFilters';
import { getAnimals } from '../../services/getAnimals';
import { getMyFavoriteAnimals } from '../../services/FavoriteAnimalsService';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';

function Adopt() {
    const { getToken, isSignedIn } = useAuth();

    const [animals, setAnimals] = useState([]);
    const [displayAnimals, setDisplayAnimals] = useState([]);
    const [favoriteAnimalIds, setFavoriteAnimalIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAnimalModalOpen, setIsAnimalModalOpen] = useState(false);
    const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
    const [displayAnimal, setDisplayAnimal] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Load the list of animals once when the component mounts
    useEffect(() => {
        async function fetchAnimals() {
            try {
                setLoading(true);
                setError(null);

                const data = await getAnimals();

                setAnimals(data);
                setDisplayAnimals(data);
            } catch (error) {
                console.error(error);
                setError('Unable to load animals. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        fetchAnimals();
    }, []);

    // Load the user's favorites once when signed in
    useEffect(() => {
        async function fetchFavorites() {
            if (!isSignedIn) {
                setFavoriteAnimalIds(new Set());
                return;
            }

            try {
                const token = await getToken();
                const favorites = await getMyFavoriteAnimals(token);

                setFavoriteAnimalIds(
                    new Set(favorites.map(animal => animal.id))
                );
            } catch (error) {
                console.error('Unable to load favorites:', error);
            }
        }

        fetchFavorites();

        // Listen for favorite changes from the account panel
        window.addEventListener('favorites-updated', fetchFavorites);

        return () => {
            window.removeEventListener('favorites-updated', fetchFavorites);
        };
    }, [isSignedIn, getToken]);

    // Re-run filters + search whenever the search text or underlying data changes
    useEffect(() => {
        applyFilters();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchTerm, animals, favoriteAnimalIds]);

    // Update favorite state immediately when the modal changes it
    function handleFavoriteChange(animalId, isFavorite) {
        setFavoriteAnimalIds(previous => {
            const updated = new Set(previous);

            if (isFavorite) {
                updated.add(animalId);
            } else {
                updated.delete(animalId);
            }

            return updated;
        });
    }

    // Apply the selected filters and search term to the list of animals
    function applyFilters() {
        let filteredAnimals = [...animals];

        // Get the selected filters for each category
        const selectedSpecies = getSelectedFilters(['species-dog', 'species-cat']);
        const selectedGenders = getSelectedFilters(['gender-male', 'gender-female']);
        const selectedAges = getSelectedFilters(['age-young', 'age-adult', 'age-senior']);
        const selectedSizes = getSelectedFilters(['size-small', 'size-medium', 'size-large']);
        const selectedFavorites = getSelectedFilters(['Favorite']);

        if (selectedFavorites) {

            filteredAnimals = filterByFavorite(filteredAnimals, Array.from(favoriteAnimalIds));

        }

        if (selectedSpecies) {
            filteredAnimals = filterBySpecies(filteredAnimals, selectedSpecies);
        }

        if (selectedGenders) {
            filteredAnimals = filterByGender(filteredAnimals, selectedGenders);
        }

        if (selectedAges) {
            const ageRanges = selectedAges.map(age => {
                switch (age) {
                    case 'Young':
                        return { min: 0, max: 17 };
                    case 'Adult':
                        return { min: 18, max: 120 };
                    case 'Senior':
                        return { min: 121, max: Infinity };
                    default:
                        return null;
                }
            }).filter(range => range !== null);

            filteredAnimals = filterByAge(filteredAnimals, ageRanges);
        }

        if (selectedSizes) {
            filteredAnimals = filterBySize(filteredAnimals, selectedSizes);
        }

        const term = searchTerm.trim().toLowerCase();

        if (term) {

            filteredAnimals = filteredAnimals.filter(animal =>
                    animal.name?.toLowerCase().includes(term) ||
                    animal.breed?.toLowerCase().includes(term)
            );

        }

        setDisplayAnimals(filteredAnimals);
    }

    function handleAnimalClick(animal) {
        setDisplayAnimal(animal);
        setIsAnimalModalOpen(true);
    }

    function handleAnimalClose() {
        setIsAnimalModalOpen(false);
    }

    return (
        <main className="Adopt">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />

            <div className="adopt-content">
                <AnimalFilters onFilterChange={applyFilters} />

                <div className="animal-content">
                    {
                        //If there are no animals to display, show a message. Otherwise, display the list of animals in cards.
                    }
                    {loading ? (
                        <p>Loading animals...</p>
                    ) : error ? (
                        <p>{error}</p>
                    ) : animals.length === 0 ? (
                        <p>No Animals are currently available for adoption or no animals match your search/filters.</p>
                    ) : (
                        <div className="animal-list">
                            {displayAnimals.map(displayAnimal => (
                                <Card
                                    key={displayAnimal.id}
                                    title={displayAnimal.name}
                                    description={`${displayAnimal.species} | ${displayAnimal.breed} | ${displayAnimal.gender}`}
                                    buttonText="Meet Me"
                                    onAction={() => handleAnimalClick(displayAnimal)}
                                    imageUrl={displayAnimal.imageUrl}
                                    status={displayAnimal.status}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {
                //If the animal modal is open, display it with the selected animal's details. If the adoption modal is open, display it as well.
            }
            {isAnimalModalOpen && (
                <AnimalModal
                    animal={displayAnimal}
                    onClose={handleAnimalClose}
                    onAdopt={() => setIsAdoptionModalOpen(true)}
                    isFavorite={favoriteAnimalIds.has(displayAnimal?.id)}
                    onFavoriteChange={handleFavoriteChange}
                />
            )}

            {isAdoptionModalOpen && (
                <AdoptionModal
                    animal={displayAnimal}
                    onClose={() => setIsAdoptionModalOpen(false)}
                />
            )}
        </main>
    );
}

export default Adopt;
