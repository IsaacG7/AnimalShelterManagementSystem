export async function getAllEvents() {
    const response = await fetch('/api/AnimalShelter/Events');

    if (!response.ok) {
        throw new Error('Failed to retrieve animals');
    }

    const events = await response.json();

    return events;
}