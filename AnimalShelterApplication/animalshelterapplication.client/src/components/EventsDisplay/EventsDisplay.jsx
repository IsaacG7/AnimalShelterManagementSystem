import './EventsDisplay.css';
import { useEffect, useState } from 'react';
import { getAllEvents } from '../../services/EventService';
import Card from '../../components/Card/Card';


function EventsDisplay() {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [events, setEvents] = useState([]);

    useEffect(() => {

        async function fetchEvents() {
            try {
                const data = await getAllEvents();

                //soonest event first
                const sorted = [...data].sort(
                    (a, b) => new Date(a.startDate) - new Date(b.endDate)
                );

                setEvents(sorted);
                setError(null);


            } catch (error) {
                console.error(error);
                setError('Unable to load the events. Please try again later.');
            } finally { setLoading(false); }

        }
        fetchEvents();

    }, []);



        function handleClick(event) {
            const to = 'animalsheltergl@gmail.com';
            const subject = `Volunteer sign-up: ${event.name}`;
            const body =
                `Hello,

                I would like to volunteer for ${event.name}.

                Date: ${new Date(event.startDate).toLocaleString()} - ${new Date(event.endDate).toLocaleString()}


                Name:
                Phone:

                Thank you!`;

            // encodeURIComponent keeps spaces, line breaks, and symbols from breaking the link
            window.location.href =
                `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        }

     
    

    return (
        <div className="events-display">
            {loading ? (
                <p>Loading Animals...</p>
            ) : error ? (
                <p>{error}</p>
            ) : events.length === 0 ? (
                <p>There are currently no Volunteer events scheduled.</p>
            ) : (
                <div className="events-list">
                    {events.map(event => (
                        <Card
                            key={event.id}
                            title={event.name}
                            description={`Start time: ${new Date(event.startDate).toLocaleString()} | End Time: ${new Date(event.endDate).toLocaleString()} | ${event.description}`}
                            buttonText="Click to volunteer!"
                            onAction={() => handleClick(event)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default EventsDisplay;
