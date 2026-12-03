import './Eventsdisplay.css';
import { useEffect, useState } from 'react';
import { getEvents } from '../../services/getEvents';
import { formatDateTime } from '../../services/EventService';

function EventsDisplay() {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [events, setEvents] = useState([]);

    useEffect(() => {

        async function fectchEvents() {
            try {
                const data = await getEvents();

                //soonest event first
                const sorted = [...data].sort(
                    (a, b) => new Date(a.startDateTime) - new Date(b.endDateTime)
                );

                setEvents(sorted);
                setErorr(null);


            } catch (error) {
                console.error(error);
                setError('Unable to load the events. Please try again later.');
            } finally { setLoading(false); }

        }
        fetchEvents();

    });

    function handleCardClick(event) {



    }

    return (
    
  );
}

export default EventsDisplay;