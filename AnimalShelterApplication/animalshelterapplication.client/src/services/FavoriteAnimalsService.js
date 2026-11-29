
// gets all the animals favorited by the signed in user
export async function getMyFavoriteAnimals(token) {

    const response = await fetch('/api/AnimalShelter/MyFavoriteAnimals', {
        headers: {
            // the token tells the server who is asking
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to retrieve favorite animals');
    }

    const animals = await response.json();

    return animals;
}


// adds an animal to the signed in user's favorites
export async function addFavoriteAnimal(animalId, token) {

    const response = await fetch(`/api/AnimalShelter/MyFavoriteAnimals/${animalId}`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Unable to add animal to favorites');
    }

    return response;
}


// removes an animal from the signed in user's favorites
export async function removeFavoriteAnimal(animalId, token) {

    const response = await fetch(`/api/AnimalShelter/MyFavoriteAnimals/${animalId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Unable to remove animal from favorites');
    }

    return response;
}
