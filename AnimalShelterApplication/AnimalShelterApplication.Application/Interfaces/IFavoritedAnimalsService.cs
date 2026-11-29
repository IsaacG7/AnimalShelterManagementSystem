
using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IFavoritedAnimalsService
    {
        // retrieves all animals favorited by a specific user
        Task<List<Animal>> GetUserFavoriteAnimalsAsync(string clerkUserId);

        // adds an animal to a user's favorites
        Task<bool> AddFavoriteAnimalAsync(string clerkUserId, int animalId);

        // removes an animal from a user's favorites
        Task<bool> RemoveFavoriteAnimalAsync(string clerkUserId, int animalId);
    }
}
