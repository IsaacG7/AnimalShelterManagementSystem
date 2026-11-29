import './AdminAnimals.css';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { getAnimals } from '../../services/getAnimals';
import { updateAnimalStatus, deleteAnimal } from '../../services/adminService';
import AnimalFormModal from '../AnimalFormModal/AnimalFormModal';

function AdminAnimals() {

    const { getToken } = useAuth();

    const [animals, setAnimals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // shows a message when a status change or a delete fails
    const [actionError, setActionError] = useState('');

    // controls the add and edit form
    const [showForm, setShowForm] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState(null);

    // changing this number makes the effect below run again and reload the animals
    const [refreshCount, setRefreshCount] = useState(0);

    useEffect(() => {
        async function fetchAnimals() {
            try {
                const data = await getAnimals();
                setAnimals(data);
                setError(null);
            } catch (error) {
                console.error(error);
                setError('Unable to load the animals. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        fetchAnimals();
    }, [refreshCount]);

    function reloadAnimals() {
        setRefreshCount(count => count + 1);
    }

    function handleAddClick() {
        // no animal means the form is adding a new one
        setEditingAnimal(null);
        setShowForm(true);
    }

    function handleEditClick(animal) {
        setEditingAnimal(animal);
        setShowForm(true);
    }

    // runs after the form saved so we close it and show the new values
    function handleSaved() {
        setShowForm(false);
        reloadAnimals();
    }

    async function handleStatusChange(animal, newStatus) {
        setActionError('');

        try {
            const token = await getToken();
            await updateAnimalStatus(animal.id, newStatus, token);

            // update just this animal in the list so there is no need to reload everything
            setAnimals(prev =>
                prev.map(a => a.id === animal.id ? { ...a, status: newStatus } : a)
            );
        } catch (error) {
            console.error(error);
            setActionError(`Unable to change the status of ${animal.name}.`);
        }
    }

    async function handleDeleteClick(animal) {
        // deleting cannot be undone so we ask first
        const confirmed = window.confirm(
            `Delete ${animal.name}? This also permanently deletes any adoption applications and medical records for this animal.`
        );

        if (!confirmed) {
            return;
        }

        setActionError('');

        try {
            const token = await getToken();
            await deleteAnimal(animal.id, token);
            reloadAnimals();
        } catch (error) {
            console.error(error);
            setActionError(`Unable to delete ${animal.name}.`);
        }
    }

    return (

        <section className="admin-animals">

            <div className="admin-animals-toolbar">

                <h2>Animals</h2>

                <button className="admin-button admin-button-primary" onClick={handleAddClick}>
                    + Add Animal
                </button>

            </div>

            {actionError && <p className="admin-error">{actionError}</p>}

            {loading ? (
                <p>Loading animals...</p>
            ) : error ? (
                <p className="admin-error">{error}</p>
            ) : animals.length === 0 ? (
                <p>There are no animals yet. Click Add Animal to create one.</p>
            ) : (

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Species</th>
                                <th>Breed</th>
                                <th>Gender</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {animals.map(animal => (

                                <tr key={animal.id}>

                                    <td>{animal.name}</td>
                                    <td>{animal.species}</td>
                                    <td>{animal.breed}</td>
                                    <td>{animal.gender}</td>

                                    <td>
                                        <select
                                            value={animal.status}
                                            onChange={(e) => handleStatusChange(animal, e.target.value)}>
                                            <option value="Available">Available</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Adopted">Adopted</option>
                                        </select>
                                    </td>

                                    <td>
                                        <div className="admin-actions">
                                            <button
                                                className="admin-button admin-button-secondary"
                                                onClick={() => handleEditClick(animal)}>
                                                Edit
                                            </button>
                                            <button
                                                className="admin-button admin-button-danger"
                                                onClick={() => handleDeleteClick(animal)}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

            {showForm && (
                <AnimalFormModal
                    animal={editingAnimal}
                    onClose={() => setShowForm(false)}
                    onSaved={handleSaved}
                />
            )}

        </section>

    );
}

export default AdminAnimals;