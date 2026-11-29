// sends a request to the admin api with the signed in users token
async function sendAdminRequest(url, method, token, body) {
    const options = {
        method: method,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    // only requests that send data need a body and a content type
    if (body) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(`Admin request failed with status ${response.status}`);
    }

    return response;
}

// asks the server if the signed in user is an admin
export async function getIsAdmin(token) {
    const response = await sendAdminRequest('/api/Admin/IsAdmin', 'GET', token);
    const isAdmin = await response.json();

    return isAdmin;
}

// adds a new animal
export async function createAnimal(animal, token) {
    return await sendAdminRequest('/api/Admin/Animals', 'POST', token, animal);
}

// changes all the values of an existing animal
export async function updateAnimal(animalId, animal, token) {
    return await sendAdminRequest(`/api/Admin/Animals/${animalId}`, 'PUT', token, animal);
}

// changes only the adoption status of an animal
export async function updateAnimalStatus(animalId, status, token) {
    return await sendAdminRequest(`/api/Admin/Animals/${animalId}/Status`, 'PUT', token, { status: status });
}

// deletes an animal along with its applications and medical records
export async function deleteAnimal(animalId, token) {
    return await sendAdminRequest(`/api/Admin/Animals/${animalId}`, 'DELETE', token);
}