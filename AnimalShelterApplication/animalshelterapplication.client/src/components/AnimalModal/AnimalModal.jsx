
import './AnimalModal.css';
import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/react';
import {
    addFavoriteAnimal,
    removeFavoriteAnimal
} from '../../services/FavoriteAnimalsService';
import { Star } from 'lucide-react';

function AnimalModal({ animal, onClose, onAdopt, isFavorite, onFavoriteChange }) {

    const { getToken, isSignedIn } = useAuth();

    const [localIsFavorite, setLocalIsFavorite] = useState(isFavorite);
    const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);

    // Keep the local state synchronized with Adopt.jsx
    useEffect(() => {
        setLocalIsFavorite(isFavorite);
    }, [animal?.id, isFavorite]);

    async function handleFavoriteClick() {
        if (!isSignedIn || isUpdatingFavorite) {
            return;
        }

        const newFavoriteStatus = !localIsFavorite;

        // Update the star immediately
        setLocalIsFavorite(newFavoriteStatus);

        try {
            setIsUpdatingFavorite(true);

            const token = await getToken();

            if (newFavoriteStatus) {
                await addFavoriteAnimal(animal.id, token);
            } else {
                await removeFavoriteAnimal(animal.id, token);
            }

            // Update the favorites list in Adopt.jsx
            onFavoriteChange(animal.id, newFavoriteStatus);

        } catch (error) {
            console.error('Unable to update favorite:', error);

            // Revert the star if the database request fails
            setLocalIsFavorite(!newFavoriteStatus);
        } finally {
            setIsUpdatingFavorite(false);
        }
    }

    if (!animal) return null;

    return (
        <div className="animal-modal-overlay">

            <div className="animal-modal">

                {/* Modal Header */}
                <div className="animal-modal-header">

                    <button onClick={onClose}>
                        X
                    </button>

                    <button onClick={onAdopt}>
                        Adopt
                    </button>

                </div>

                {/* Animal Information */}
                <div className="animal-modal-content">

                    <div className="animal-profile">

                        <div className="animal-photo">

                            {animal.imageUrl ? (
                                <img
                                    src={animal.imageUrl}
                                    alt={animal.name}
                                />
                            ) : (
                                <div className="no-animal-photo">
                                    <span>No Photo Available</span>
                                </div>
                            )}

                        </div>

                        <div className="animal-details">

                            <div className="animal-name-container">

                                <h2>{animal.name}</h2>

                                <button
                                    className={`favorite-button ${localIsFavorite ? 'favorited' : ''}`}
                                    onClick={handleFavoriteClick}
                                    disabled={!isSignedIn || isUpdatingFavorite}
                                    aria-label={localIsFavorite ? 'Remove from favorites' : 'Add to favorites'}
                                    title={localIsFavorite ? 'Remove from favorites' : 'Add to favorites'}
                                >
                                    <Star
                                        size={24}
                                        fill={localIsFavorite ? '#E3A21A' : 'none'}
                                        color={localIsFavorite ? '#E3A21A' : 'currentColor'}
                                        strokeWidth={2}
                                    />
                                </button>

                            </div>

                            <p>{animal.species}</p>
                            <p>{animal.breed}</p>
                            <p>{animal.gender}</p>
                            <p>{animal.weight} lbs</p>
                            <p>Date of Birth: {animal.dateOfBirth}</p>

                        </div>

                    </div>

                    {/* Description */}
                    <div className="animal-description">

                        <h3>Description</h3>
                        <p>{animal.description}</p>

                    </div>

                    {/* Medical Information */}
                    <div className="animal-health-information">

                        <h3>Medical Information</h3>

                        <div className="health-grid">

                            <div className="health-card">

                                <h4>Vaccinations</h4>

                                {animal.vaccinations?.length > 0 ? (
                                    <ul>
                                        {animal.vaccinations.map((vaccination, index) => (
                                            <li key={index}>
                                                {vaccination.vaccName || vaccination}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>No vaccination records.</p>
                                )}

                            </div>

                            <div className="health-card">

                                <h4>Dietary Restrictions</h4>

                                {animal.dietaryRestrictions?.length > 0 ? (
                                    <ul>
                                        {animal.dietaryRestrictions.map((restriction, index) => (
                                            <li key={index}>
                                                {restriction.restrictionName || restriction}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>None reported.</p>
                                )}

                            </div>

                            <div className="health-card">

                                <h4>Altered status</h4>
                                {animal.isFixed ? 'Fixed' : 'Not fixed'}

                            </div>

                            <div className="health-card">

                                <h4>Behavioral Details</h4>
                                <p>
                                    {animal.behavioralDetails || 'No details reported.'}
                                </p>

                            </div>

                        </div>

                        <div className="special-care">

                            <h4>Special Care Instructions</h4>
                            <p>
                                {animal.specialCareDetails || 'No special care instructions reported.'}
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default AnimalModal;
