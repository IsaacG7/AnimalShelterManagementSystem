import './EventFormModal.css'; 
import { useState } from 'react'; 
import { useAuth } from '@clerk/react';
import { createVolunteerEvent, updateVolunteerEvent } from '../../services/AdminService'; 

//A datetime-tool input needs "yyyy-mm-ddthh:mm" in the local time zone
//so we conver the date from the server into that shape

function toIntputvalue(dateString) {

    if (!dateString) {
        return '';

    }

    const date = new Date(dateString);
    const offsetInMs = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offsetInMs).toISOString().slice(0, 16);

}

//one form for both adding and editing events. If event is null, the form is adding a new one. Otherwise it is editing an existing one.
function EventFormModal() {
    const { getToken } = useAuth();

    //start with the values of the event being edited or with empty values for a new event
    const [form, setForm] = useState({
        title: event ? event.title : '',
        description: event ? event.description : '',
        startDateTime: event ? toIntputvalue(event.startDateTime) : '',
        endDateTime: event ? toIntputvalue(event.endDateTime) : '',
        volunteersNeeded: event ? event.volunteersNeeded : 1

    });

    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);


    function handleChange(e) {
        const { name, value } = e.target;

        setForm(prev => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e) {

        e.preventDefault();
        setError('');

        // the browser cannot compare the two times for us so we check here
        if (new Date(form.endDateTime) <= new Date(form.startDateTime)) {
            setError('The end time must be after the start time.');
            return;
        }

        setIsSaving(true);

        try {

            //the token proves to our server that the user is signed in and is an admin
            const token = await getToken();

            //the server gets ull date string and not the form format
            const payload = {

                title: form.title,
                description: form.description,
                startDateTime: new Date(form.startDateTime).toISOString(),
                endDateTime: new Date(form.endDateTime).toISOString(),
                volunteersNeeded: form.volunteersNeeded

            };

            if (event) {

                await updateVolunteerEvent(event.eventId, payload, token);

            } else {
                await createVolunteerEvent(payload, token);
            }

            onSaved();

        } catch (err) {
            console.error(err);
            setError('Unable to save the event. Check that every input is valid and try again.');
        } finally {
            setIsSaving(false);
        }
    }

    return (

        <div className="event-form-overlay">

            <div className="event-form-modal">

                <button className="event-form-close" onClick={onClose}>
                X
                </button>

                <h2>{event ? 'Edit Event' : 'Add Event'}</h2>

                <form className="event-form" onSubmit={handleSubmit}>

                   <div className="event-form-grid">

                        <div className="event-form-field">

                            <label htmlFor="eventTitle">Title</label>
                            <input
                                id="eventTitle"
                                name="title"
                                type="text"
                                maxLength="100"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="event-form-field">

                            <label htmlFor="eventStateDateTime">Starts</label>
                            <input
                                id="eventStartDateTime"
                                name="startDateTime"
                                type="datetime-local"
                                value={form.startDateTime}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="event-form-field">

                            <label htmlFor="eventEndDateTime">Ends</label>
                            <input
                                id="eventEndDateTime"
                                name="endDateTime"
                                type="datetime-local"
                                value={form.endDateTime}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="event-form-field">

                            <label htmlFor="eventVolunteersNeeded">Volunteers Needed</label>
                            <input
                                id="eventVolunteersNeeded"
                                name="volunteersNeeded"
                                type="number"
                                min="1"
                                step="1"
                                value={form.volunteersNeeded}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="event-form-field">

                            <label htmlFor="eventDescription">Description</label>
                            <input
                                id="eventDescription"
                                name="description"
                                maxLength="500"
                                value={form.description}
                                onChange={handleChange}
                                required
                            />

                        </div>

                    </div>

                    {error && <p className="event-form-error">{error}</p>}

                    <div className="event-form-actions">
                        <button type="button" className="event-form-button event-form-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="event-form-button event-form-save" disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save Event'}
                        </button>
                    </div>

                </form>

            </div>

        </div>

    );
}

export default EventFormModal;