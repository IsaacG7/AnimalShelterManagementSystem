import './AdminVolunteering.css';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { getAllEvents } from '../../services/EventService';
import { deleteVolunteerEvent } from '../../services/AdminService';
import EventFormModal from '../EventFormModal/EventFormModal';


// turns an ISO date string into something readable like "Sat, Dec 6, 2026, 9:00 AM"
function formatDateTime(value) {
    if (!value) {
        return '';
    }

    return new Date(value).toLocaleString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}

function AdminVolunteering() {
    const { getToken } = useAuth();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // shows a message when a delete fails
    const [actionError, setActionError] = useState('');

    // controls the add and edit form
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    // changing this number makes the effect below run again and reload the events
    const [refreshCount, setRefreshCount] = useState(0);

    useEffect(() => {
        async function fetchEvents() {
            try {
                const data = await getAllEvents();

                // soonest event first
                const sorted = [...data].sort(
                    (a, b) => new Date(a.startDateTime) - new Date(b.startDateTime)
                );

                setEvents(sorted);
                setError(null);
            } catch (error) {
                console.error(error);
                setError('Unable to load the events. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        fetchEvents();
    }, [refreshCount]);

    function reloadEvents() {

        setRefreshCount(count => count + 1);

    }

    function handleAddClick() {
        // no event means the form is adding a new one
        setEditingEvent(null);
        setShowForm(true);
    }

    function handleEditClick(event) {
        setEditingEvent(event);
        setShowForm(true);
    }

    function handleSaved() {
        setShowForm(false);
        reloadEvents();
    }

    async function handleDeleteClick(event) {

        //deleting cannot be undone so recieving confirmation
        const confirmed = window.confirm(
            `Are you sure you want to delete the event "${event.title}"? This action cannot be undone.`
        );

        if (!confirmed) {
            // do not delete
            return;
        }

        setActionError('');

        try {

            const token = await getToken();
            await deleteVolunteerEvent(event.eventId, token);
            reloadEvents();

        } catch (error) {
            console.error(error);
            setActionError(`Unable to delete the event "${event.title}".`);
        }

    }

    return (

        <section className="admin-events">

            <div className="admin-events-toolbar">

                <h2>Volunteer Events</h2>

                <button className="admin-button admin-button-primary" onClick={handleAddClick}>
                + Add Event
                </button>

            </div>

            {actionError && <p className="admin-error">{actionError}</p>}

            {loading ? (

                <p>Loading events...</p>

            ) : error ? (
                <p className="admin-error">{error}</p>
            ) : events.length === 0 ? (

                <p>No events found.</p>

            ) : (

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Starts</th>
                                <th>Ends</th>
                                <th>Volunteers Needed</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {events.map(event => (

                                <tr key={event.eventId}>

                                    <td>
                                        <strong>{event.title}</strong>
                                        {event.description && (
                                            <p className="admin-events-description">{event.description}</p>
                                        )}
                                    </td>
                                    <td>{formatDateTime(event.startDateTime)}</td>
                                    <td>{formatDateTime(event.endDateTime)}</td>

                                    <td>
                                        <div className="admin-actions">
                                            <button
                                                className="admin-button admin-button-secondary"
                                                onClick={() => handleEditClick(event)}>
                                                Edit
                                            </button>
                                            <button
                                                className="admin-button admin-button-danger"
                                                onClick={() => handleDeleteClick(event)}>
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
                <EventFormModal
                    event={editingEvent}
                    onClose={() => setShowForm(false)}
                    onSaved={handleSaved}
                />

            )}




        </section>



    )
      

}


export default AdminVolunteering;