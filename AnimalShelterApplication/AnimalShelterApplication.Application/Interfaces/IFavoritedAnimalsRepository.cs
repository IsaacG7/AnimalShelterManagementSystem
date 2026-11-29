
using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IFavoritedAnimalsRepository
    {
        // retrieves all animals favorited by a specific user
        Task<List<Animal>> GetFavoriteAnimalsByUserIdAsync(int userId);

        // adds an animal to a user's favorites
        Task<bool> AddFavoriteAnimalAsync(int userId, int animalId);

        // removes an animal from a user's favorites
        Task<bool> RemoveFavoriteAnimalAsync(int userId, int animalId);
    }
}
