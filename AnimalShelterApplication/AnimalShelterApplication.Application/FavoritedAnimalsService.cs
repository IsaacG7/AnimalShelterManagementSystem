//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application
{
    public class FavoritedAnimalsService : IFavoritedAnimalsService
    {
        private readonly IFavoritedAnimalsRepository _favoriteRepo;
        private readonly IUserRepository _userRepo;

        public FavoritedAnimalsService(IFavoritedAnimalsRepository favoriteRepo, IUserRepository userRepo)
        {
            _favoriteRepo = favoriteRepo;
            _userRepo = userRepo;
        }

        public async Task<List<Animal>> GetUserFavoriteAnimalsAsync(string clerkUserId)
        {
            // turn the clerk id from the token into our own database user id
            var userId = await _userRepo.GetUserIdByClerkIdAsync(clerkUserId);

            // no user record means there are no favorites to return
            if (userId == null)
            {
                return new List<Animal>();
            }

            return await _favoriteRepo.GetFavoriteAnimalsByUserIdAsync(userId.Value);
        }

        public async Task<bool> AddFavoriteAnimalAsync(string clerkUserId, int animalId)
        {
            // find our own user record using the clerk id
            var userId = await _userRepo.GetUserIdByClerkIdAsync(clerkUserId);

            if (userId == null)
            {
                return false;
            }

            return await _favoriteRepo.AddFavoriteAnimalAsync(userId.Value, animalId);
        }

        public async Task<bool> RemoveFavoriteAnimalAsync(string clerkUserId, int animalId)
        {
            // find our own user record using the clerk id
            var userId = await _userRepo.GetUserIdByClerkIdAsync(clerkUserId);

            if (userId == null)
            {
                return false;
            }

            return await _favoriteRepo.RemoveFavoriteAnimalAsync(userId.Value, animalId);
        }
    }
}
