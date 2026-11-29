export async function CreateAdoptionApplicationAsync(application, token) {

    const response = await fetch('/api/AnimalShelter/AdptApplication', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(application)
    });

    // 409 means the user already has an active application for this animal
    if (response.status === 409) {
        throw new Error('ALREADY_APPLIED');
    }

    if (!response.ok) {
        throw new Error('Unable to submit adoption application');
    }
    return response;
}

// gets the adoption applications for the signed in user
export async function getMyApplications(token) {
    const response = await fetch('/api/AnimalShelter/MyAdptApplications', {
        headers: {
            // the token tells the server who is asking
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to retrieve adoption applications');
    }

    const applications = await response.json();

    return applications;
}