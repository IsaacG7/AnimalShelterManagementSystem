
import './AdminApplications.css';
import { useAuth } from '@clerk/react';
import { useEffect, useState } from 'react';
import {
    getAllApplications,
    updateApplicationStatus,
    deleteApplication
} from '../../services/AdminService';
function AdminApplications() {

    const { getToken } = useAuth();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionError, setActionError] = useState('');
    const [expandedApplication, setExpandedApplication] = useState(null);

    const [refreshCount, setRefreshCount] = useState(0);

    useEffect(() => {
        async function fetchApplications() {
            try {
                const token = await getToken();
                const data = await getAllApplications(token);

                setApplications(data);
                setError(null);
            } catch (error) {
                console.error(error);
                setError('Unable to load adoption applications.');
            } finally {
                setLoading(false);
            }
        }

        fetchApplications();
    }, [refreshCount]);

    async function handleDeleteApplication(application) {

        const confirmed = window.confirm(
            `Delete the adoption application from ${application.applicant?.firstName || 'this applicant'} for ${application.animalName}? This cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setActionError('');

        try {
            const token = await getToken();

            await deleteApplication(application.id, token);

            setApplications(previous =>
                previous.filter(a => a.id !== application.id)
            );

            if (expandedApplication === application.id) {
                setExpandedApplication(null);
            }

        } catch (error) {
            console.error(error);

            setActionError(
                `Unable to delete application #${application.id}.`
            );
        }
    }



    async function handleStatusChange(application, newStatus) {
        setActionError('');

        try {
            const token = await getToken();

            await updateApplicationStatus(
                application.id,
                newStatus,
                token
            );

            setApplications(previous =>
                previous.map(a =>
                    a.id === application.id
                        ? { ...a, applicationStatus: newStatus }
                        : a
                )
            );
        } catch (error) {
            console.error(error);
            setActionError(
                `Unable to update application #${application.id}.`
            );
        }
    }

    function toggleExpanded(applicationId) {
        setExpandedApplication(previous =>
            previous === applicationId ? null : applicationId
        );
    }

    function getStatusClass(status) {
        switch (status) {
            case 'Approved':
                return 'application-status-approved';
            case 'Denied':
                return 'application-status-denied';
            default:
                return 'application-status-pending';
        }
    }

    return (

        <section className="admin-applications">

            <div className="admin-applications-toolbar">
                <h2>Adoption Applications</h2>
            </div>

            {actionError && (
                <p className="admin-error">{actionError}</p>
            )}

            {loading ? (
                <p>Loading applications...</p>
            ) : error ? (
                <p className="admin-error">{error}</p>
            ) : applications.length === 0 ? (
                <p>There are no adoption applications yet.</p>
            ) : (

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Applicant</th>
                                <th>Animal</th>
                                <th>Submitted</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {applications.map(application => (

                                <>
                                    <tr key={application.id}>

                                        <td>
                                            {application.applicant
                                                ? `${application.applicant.firstName} ${application.applicant.lastName}`
                                                : `User #${application.adopterUserId}`}
                                        </td>

                                        <td>
                                            {application.animalName || `Animal #${application.animalId}`}
                                        </td>

                                        <td>
                                            {application.applicationSubmissionDate}
                                        </td>

                                        <td>
                                            <span className={`application-status ${getStatusClass(application.applicationStatus)}`}>
                                                {application.applicationStatus}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-actions">

                                                <button
                                                    className="admin-button admin-button-secondary"
                                                    onClick={() => toggleExpanded(application.id)}>
                                                    {expandedApplication === application.id
                                                        ? 'Hide Details'
                                                        : 'View Details'}
                                                </button>


                                                <select
                                                    value={application.applicationStatus}
                                                    onChange={e => handleStatusChange(application, e.target.value)}>
                                                    <option value="Pending">Pending</option>
                                                    <option value="Approved">Approved</option>
                                                    <option value="Denied">Denied</option>
                                                </select>
                                                <button
                                                    className="admin-button admin-button-danger"
                                                    onClick={() => handleDeleteApplication(application)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>

                                    </tr>

                                    {expandedApplication === application.id && (

                                        <tr key={`${application.id}-details`}>
                                            <td colSpan="5">

                                                <div className="application-details">

                                                    <h3>Applicant Information</h3>

                                                    <p>
                                                        <strong>Name:</strong>{' '}
                                                        {application.applicant
                                                            ? `${application.applicant.firstName} ${application.applicant.lastName}`
                                                            : 'Unavailable'}
                                                    </p>

                                                    <p>
                                                        <strong>Email:</strong>{' '}
                                                        {application.applicant?.email || 'Unavailable'}
                                                    </p>

                                                    <p>
                                                        <strong>Phone:</strong>{' '}
                                                        {application.applicant?.phoneNumber || 'Unavailable'}
                                                    </p>

                                                    <h3>Application Details</h3>

                                                    <p>
                                                        <strong>Years of Pet Experience:</strong>{' '}
                                                        {application.yearsOfPetExperience}
                                                    </p>

                                                    <p>
                                                        <strong>Home Type:</strong>{' '}
                                                        {application.homeType}
                                                    </p>

                                                    <p>
                                                        <strong>Number of Household Members:</strong>{' '}
                                                        {application.numOfHomeOccupants}
                                                    </p>

                                                    <h3>Currently Owned Pets</h3>

                                                    {application.currentPets?.length > 0 ? (

                                                        <ul>
                                                            {application.currentPets.map(pet => (
                                                                <li key={pet.id}>
                                                                    {pet.name} — {pet.breed}, {pet.gender}
                                                                </li>
                                                            ))}
                                                        </ul>

                                                    ) : (
                                                        <p>No currently owned pets listed.</p>
                                                    )}

                                                </div>

                                            </td>
                                        </tr>

                                    )}

                                </>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </section>

    );
}

export default AdminApplications;
