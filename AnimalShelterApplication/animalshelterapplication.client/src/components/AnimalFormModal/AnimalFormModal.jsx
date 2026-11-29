import './AnimalFormModal.css';
import { useState } from 'react';
import { useAuth } from '@clerk/react';
import { createAnimal, updateAnimal } from '../../services/AdminService';

// one form for both adding and editing
// when animal is null we are adding a new animal and otherwise we are editing that animal
// onSaved is called after the server saves so the list can reload and the form can close
function AnimalFormModal({ animal, onClose, onSaved }) {

    const { getToken } = useAuth();

    // start with the values of the animal being edited or with empty values for a new one
    const [form, setForm] = useState({
        name: animal ? animal.name : '',
        species: animal ? animal.species : 'Dog',
        breed: animal ? animal.breed : '',
        gender: animal ? animal.gender : 'Male',
        weight: animal ? animal.weight : '',
        dateOfBirth: animal ? animal.dateOfBirth : '',
        status: animal ? animal.status : 'Available',
        isFixed: animal ? animal.isFixed : false,
        imageUrl: animal ? animal.imageUrl : '',
        description: animal ? animal.description : '',
        behavioralDetails: animal ? animal.behavioralDetails : '',
        specialCareDetails: animal ? animal.specialCareDetails : ''
    });

    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    function handleChange(e) {
        const { name, value, type, checked } = e.target;

        // a checkbox keeps its answer in checked and everything else keeps it in value
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }

    async function handleSubmitAsync(e) {
        e.preventDefault();
        setError('');
        setIsSaving(true);

        try {
            // the token proves to our server that the user is signed in
            const token = await getToken();

            const payload = {
                name: form.name,
                species: form.species,
                breed: form.breed,
                gender: form.gender,
                weight: Number(form.weight),
                dateOfBirth: form.dateOfBirth,
                status: form.status,
                isFixed: form.isFixed,
                imageUrl: form.imageUrl,
                description: form.description,
                behavioralDetails: form.behavioralDetails,
                specialCareDetails: form.specialCareDetails
            };

            if (animal) {
                await updateAnimal(animal.id, payload, token);
            } else {
                await createAnimal(payload, token);
            }

            onSaved();
        } catch (err) {
            console.error(err);
            setError('Unable to save the animal. Check that every value is valid and try again.');
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="animal-form-overlay">

            <div className="animal-form-modal">

                <button className="animal-form-close" onClick={onClose}>
                    X
                </button>

                <h2>{animal ? `Edit ${animal.name}` : 'Add Animal'}</h2>

                <form className="animal-form" onSubmit={handleSubmitAsync}>

                    <div className="animal-form-grid">

                        <div className="animal-form-field">
                            <label htmlFor="animalName">Name</label>
                            <input
                                id="animalName"
                                name="name"
                                type="text"
                                maxLength="100"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalSpecies">Species</label>
                            <select
                                id="animalSpecies"
                                name="species"
                                value={form.species}
                                onChange={handleChange}>
                                <option value="Dog">Dog</option>
                                <option value="Cat">Cat</option>
                            </select>
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalBreed">Breed</label>
                            <input
                                id="animalBreed"
                                name="breed"
                                type="text"
                                maxLength="100"
                                value={form.breed}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalGender">Gender</label>
                            <select
                                id="animalGender"
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalWeight">Weight (lbs)</label>
                            <input
                                id="animalWeight"
                                name="weight"
                                type="number"
                                min="0.1"
                                step="0.1"
                                value={form.weight}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalDateOfBirth">Date of birth</label>
                            <input
                                id="animalDateOfBirth"
                                name="dateOfBirth"
                                type="date"
                                value={form.dateOfBirth}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalStatus">Adoption status</label>
                            <select
                                id="animalStatus"
                                name="status"
                                value={form.status}
                                onChange={handleChange}>
                                <option value="Available">Available</option>
                                <option value="Pending">Pending</option>
                                <option value="Adopted">Adopted</option>
                            </select>
                        </div>

                        <div className="animal-form-field">
                            <label htmlFor="animalIsFixed">Spayed or neutered</label>
                            <label className="animal-form-checkbox">
                                <input
                                    id="animalIsFixed"
                                    name="isFixed"
                                    type="checkbox"
                                    checked={form.isFixed}
                                    onChange={handleChange}
                                />
                                Yes
                            </label>
                        </div>

                        <div className="animal-form-field animal-form-field-full">
                            <label htmlFor="animalImageUrl">Image link (optional)</label>
                            <input
                                id="animalImageUrl"
                                name="imageUrl"
                                type="url"
                                maxLength="300"
                                value={form.imageUrl}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="animal-form-field animal-form-field-full">
                            <label htmlFor="animalDescription">Description</label>
                            <textarea
                                id="animalDescription"
                                name="description"
                                maxLength="300"
                                value={form.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="animal-form-field animal-form-field-full">
                            <label htmlFor="animalBehavioralDetails">Behavioral details (optional)</label>
                            <textarea
                                id="animalBehavioralDetails"
                                name="behavioralDetails"
                                maxLength="300"
                                value={form.behavioralDetails}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="animal-form-field animal-form-field-full">
                            <label htmlFor="animalSpecialCareDetails">Special care instructions (optional)</label>
                            <textarea
                                id="animalSpecialCareDetails"
                                name="specialCareDetails"
                                maxLength="300"
                                value={form.specialCareDetails}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {error && <p className="animal-form-error">{error}</p>}

                    <div className="animal-form-actions">
                        <button type="button" className="animal-form-button animal-form-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="animal-form-button animal-form-save" disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save Animal'}
                        </button>
                    </div>

                </form>

            </div>

        </div>
    );
}

export default AnimalFormModal;