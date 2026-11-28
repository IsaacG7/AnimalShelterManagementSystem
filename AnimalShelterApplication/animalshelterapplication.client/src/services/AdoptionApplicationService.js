export default async function CreateAdoptionApplicationAsync(application, token) {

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