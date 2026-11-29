import './AdoptionModal.css';
import { useState } from 'react';
import { useAuth } from '@clerk/react';
import {CreateAdoptionApplicationAsync} from '../../services/AdoptionApplicationService';

function AdoptionModal({ animal, onClose }) {

    const { getToken, isSignedIn } = useAuth();

    const [form, setForm] = useState({
        yearsOfPetExperience: '',
        homeType: '',
        numOfHomeOccupants: ''
    });

    const [pets, setPets] = useState([]);

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    function addPet() {
        setPets(prev => [
            ...prev,
            { tempId: crypto.randomUUID(), name: '', breed: '', gender: '', dateOfBirth: '' }
        ]);
    };

    function updatePet(tempId, field, value) {
        setPets(prev =>
            prev.map(pet => pet.tempId === tempId ? { ...pet, [field]: value } : pet)
        );
    };

    function removePet(tempId) {
        setPets(prev => prev.filter(pet => pet.tempId !== tempId));
    };

    async function handleSubmitAsync(e) {
        e.preventDefault();
        setError('');

        // the token proves who the user is to our server
        const token = await getToken();

        if (!token) {
            setError('You must be signed in to submit an application.');
            return;
        }

        const currentOwnedPets = pets.map((pet) => {
            return {
                name: pet.name,
                breed: pet.breed,
                gender: pet.gender,
                dateOfBirth: pet.dateOfBirth
            };
        });

        const payload = {
            animalId: animal.id,
            yearsOfPetExperience: Number(form.yearsOfPetExperience),
            homeType: form.homeType,
            numOfHomeOccupants: Number(form.numOfHomeOccupants),
            currentOwnedPets: currentOwnedPets
        };

        setIsSubmitting(true);

        try {
            await CreateAdoptionApplicationAsync(payload, token);
            setIsSubmitted(true);
        } catch (err) {
            if (err.message === 'ALREADY_APPLIED') {
                setError(`You already have an active application for ${animal.name}.`);
            } else {
                setError('We were unable to submit your application. Please try again.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay">

            <div className="modal-content adoption-modal">

                <button className="modal-close" onClick={onClose}>
                    X
                </button>

                <h2>Adoption Application</h2>

                {isSubmitted ? (

                    <div className="adoption-form">

                        <p>
                            Thank you for applying to adopt {animal.name}! Your application has been
                            submitted and is now pending review.
                        </p>

                        <div className="form-actions">
                            <button type="button" className="submit-button" onClick={onClose}>
                                Close
                            </button>
                        </div>

                    </div>

                ) : (

                    <>
                        {animal && <p className="adoption-subtitle">Applying to adopt {animal.name}</p>}

                        {!isSignedIn && (
                            <p className="form-error">Please sign in before submitting an application.</p>
                        )}

                        <form className="adoption-form" onSubmit={handleSubmitAsync}>

                            {/* Household info */}
                            <div className="form-section">

                                <h3>About You</h3>

                                <div className="form-field">
                                    <label htmlFor="yearsOfPetExperience">Years of pet experience</label>
                                    <input
                                        id="yearsOfPetExperience"
                                        name="yearsOfPetExperience"
                                        type="number"
                                        min="0"
                                        value={form.yearsOfPetExperience}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="homeType">Home type</label>
                                    <select
                                        id="homeType"
                                        name="homeType"
                                        value={form.homeType}
                                        onChange={handleChange}
                                        required>
                                        <option value="">Select one...</option>
                                        <option value="House">House</option>
                                        <option value="Apartment">Apartment</option>
                                        <option value="Condo">Condo</option>
                                        <option value="Townhouse">Townhouse</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="form-field">
                                    <label htmlFor="numOfHomeOccupants">Number of people in your home</label>
                                    <input
                                        id="numOfHomeOccupants"
                                        name="numOfHomeOccupants"
                                        type="number"
                                        min="1"
                                        value={form.numOfHomeOccupants}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                            </div>

                            {/* Current pets */}
                            <div className="form-section">

                                <h3>Current Pets</h3>

                                {pets.length === 0 && (
                                    <p className="form-hint">No pets added. Click below if you currently own any.</p>
                                )}

                                {pets.map((pet, index) => (
                                    <div className="pet-card" key={pet.tempId}>

                                        <div className="pet-card-header">
                                            <h4>Pet {index + 1}</h4>
                                            <button
                                                type="button"
                                                className="remove-pet-button"
                                                onClick={() => removePet(pet.tempId)}>
                                                Remove
                                            </button>
                                        </div>

                                        <div className="pet-grid">

                                            <div className="form-field">
                                                <label>Name</label>
                                                <input
                                                    type="text"
                                                    value={pet.name}
                                                    onChange={(e) => updatePet(pet.tempId, 'name', e.target.value)}
                                                    required
                                                />
                                            </div>

                                            <div className="form-field">
                                                <label>Breed</label>
                                                <input
                                                    type="text"
                                                    value={pet.breed}
                                                    onChange={(e) => updatePet(pet.tempId, 'breed', e.target.value)}
                                                    required
                                                />
                                            </div>

                                            <div className="form-field">
                                                <label>Gender</label>
                                                <select
                                                    value={pet.gender}
                                                    onChange={(e) => updatePet(pet.tempId, 'gender', e.target.value)}
                                                    required>
                                                    <option value="">Select...</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                </select>
                                            </div>

                                            <div className="form-field">
                                                <label>Date of birth</label>
                                                <input
                                                    type="date"
                                                    value={pet.dateOfBirth}
                                                    onChange={(e) => updatePet(pet.tempId, 'dateOfBirth', e.target.value)}
                                                    required
                                                />
                                            </div>

                                        </div>

                                    </div>
                                ))}

                                <button type="button" className="add-pet-button" onClick={addPet}>
                                    + Add a pet
                                </button>

                            </div>

                            {error && <p className="form-error">{error}</p>}

                            <div className="form-actions">
                                <button type="button" className="cancel-button" onClick={onClose}>
                                    Cancel
                                </button>
                                <button type="submit" className="submit-button" disabled={isSubmitting || !isSignedIn}>
                                    {isSubmitting ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>

                        </form>
                    </>

                )}

            </div>

        </div>
    );
}

export default AdoptionModal;