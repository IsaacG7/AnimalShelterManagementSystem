import './MyApplicationsPanel.css';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { getMyApplications } from '../../services/AdoptionApplicationService';

// this panel is shown inside the clerk account popup so the user is always signed in here
function MyApplicationsPanel() {

    const { getToken } = useAuth();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // runs when the panel first appears and loads the applications from our server
    useEffect(() => {
        async function fetchApplications() {
            try {
                setLoading(true);
                setError(null);

                // the token proves who the user is to our server
                const token = await getToken();

                const data = await getMyApplications(token);

                setApplications(data);
            } catch (error) {
                console.error(error);
                setError('Unable to load your applications. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        fetchApplications();
    }, []);

    // builds the text for the current pets line
    function getPetNames(application) {

        if (application.currentPets.length === 0) {
            return 'None';
        }

        const names = [];

        for (const pet of application.currentPets) {
            names.push(pet.name);
        }

        return names.join(', ');
    }

    return (

        <div className="my-applications-panel">

            <h2 className="applications-title">My Adoption Applications</h2>

            {loading ? (
                <p>Loading your applications...</p>
            ) : error ? (
                <p className="applications-error">{error}</p>
            ) : applications.length === 0 ? (
                <p>You have not submitted any adoption applications yet. Visit the Adopt page to meet our animals.</p>
            ) : (

                <div className="application-list">

                    {applications.map(application => (

                        <div className="application-card" key={application.id}>

                            <div className="application-card-header">

                                <h3>{application.animalName || 'Animal no longer listed'}</h3>

                                {/* the status text is also used in the class name so each status gets its own color */}
                                <span className={`application-status status-${application.applicationStatus.toLowerCase()}`}>
                                    {application.applicationStatus}
                                </span>

                            </div>

                            <p>Submitted: {application.applicationSubmissionDate}</p>
                            <p>Home type: {application.homeType}</p>
                            <p>People in home: {application.numOfHomeOccupants}</p>
                            <p>Years of pet experience: {application.yearsOfPetExperience}</p>
                            <p>Current pets: {getPetNames(application)}</p>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );
}

export default MyApplicationsPanel;