import './AdminPage.css';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { getIsAdmin } from '../../services/AdminService';
import AdminAnimals from '../../components/AdminAnimals/AdminAnimals';
import AdminApplications from '../../components/AdminApplications/AdminApplications';
import AdminVolunteering from '../../components/AdminVolunteering/AdminVolunteering';
function AdminPage() {

    const { getToken, isSignedIn, isLoaded } = useAuth();

    // null means the server has not told us yet if this user is an admin
    const [isAdmin, setIsAdmin] = useState(null);
    const [error, setError] = useState(null);

    // which tab of the dashboard is open
    const [activeTab, setActiveTab] = useState('animals');

    useEffect(() => {
        async function checkAdmin() {
            try {
                // ask the server if this user is an admin
                const token = await getToken();
                const result = await getIsAdmin(token);
                setIsAdmin(result);
            } catch (error) {
                console.error(error);
                setError('Unable to check your access. Please try again later.');
            }
        }

        // only ask the server once clerk is done loading and a user is signed in
        if (isLoaded && isSignedIn) {
            checkAdmin();
        }
    }, [isLoaded, isSignedIn]);

    // we are still checking until clerk has loaded and the server has answered
    const checking = !isLoaded || (isSignedIn && isAdmin === null && !error);

    return (

        <main className="AdminPage">

            {checking ? (
                <p>Checking your access...</p>
            ) : !isSignedIn ? (
                <p>Please sign in to continue.</p>
            ) : error ? (
                <p className="admin-error">{error}</p>
            ) : !isAdmin ? (
                <p>You do not have permission to view this page.</p>
            ) : (

                <>
                                    <div className="admin-tabs">

                                        <button
                                            className={`admin-tab ${activeTab === 'animals' ? 'active' : ''}`}
                                            onClick={() => setActiveTab('animals')}>
                                            Animals
                                        </button>

                                        <button
                                            className={`admin-tab ${activeTab === 'applications' ? 'active' : ''}`}
                                            onClick={() => setActiveTab('applications')}>
                                            Applications
                                        </button>

                                        <button
                                            className={`admin-tab ${activeTab === 'volunteering' ? 'active' : ''}`}
                                            onClick={() => setActiveTab('volunteering')}>
                                            Volunteering
                                        </button>

                                    </div>

                                    {activeTab === 'animals' && <AdminAnimals />}

                                    {activeTab === 'applications' && <AdminApplications />}
                                    {activeTab === 'volunteering' && <AdminVolunteering />}
                </>

            )}

        </main>

    );
}

export default AdminPage;