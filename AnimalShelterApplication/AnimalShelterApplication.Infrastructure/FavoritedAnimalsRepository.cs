//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;
using AnimalShelterApplication.Infrastructure.Data;
using AnimalShelterApplication.Infrastructure.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AnimalShelterApplication.Infrastructure
{
    public class FavoritedAnimalsRepository : IFavoritedAnimalsRepository
    {
        private AnimalShelterDbContext _dbContext;
        private ILogger<FavoritedAnimalsRepository> _logger;

        public FavoritedAnimalsRepository(AnimalShelterDbContext dbContext, ILogger<FavoritedAnimalsRepository> logger)
        {
            _dbContext = dbContext;
            _logger = logger;
        }

        public async Task<List<Animal>> GetFavoriteAnimalsByUserIdAsync(int userId)
        {
            // get the ids of the animals this user has favorited
            // the highest id is the newest favorite
            var favoriteAnimalIds = await _dbContext.FavoritedAnimals
                .AsNoTracking()
                .Where(f => f.UserId == userId)
                .OrderByDescending(f => f.Id)
                .Select(f => f.AnimalId)
                .ToListAsync();

            // get the animal records along with their medical and dietary information
            var animalEntities = await _dbContext.Animals
                .AsNoTracking()
                .Include(a => a.Vaccinations)
                .Include(a => a.DietaryRestrictions)
                .Where(a => favoriteAnimalIds.Contains(a.AnimalId))
                .ToListAsync();

            // create a dictionary so we can match animals to their favorite order
            var animalDictionary = animalEntities.ToDictionary(a => a.AnimalId);

            var favoriteAnimals = new List<Animal>();

            foreach (var animalId in favoriteAnimalIds)
            {
                if (animalDictionary.TryGetValue(animalId, out var animalEntity))
                {
                    favoriteAnimals.Add(MapToDomainAnimal(animalEntity));
                }
            }

            return favoriteAnimals;
        }

        public async Task<bool> AddFavoriteAnimalAsync(int userId, int animalId)
        {
            // make sure the user and animal exist
            var userExists = await _dbContext.Users
                .AnyAsync(u => u.UserId == userId);

            var animalExists = await _dbContext.Animals
                .AnyAsync(a => a.AnimalId == animalId);

            if (!userExists || !animalExists)
            {
                return false;
            }

            // prevent the same animal from being favorited twice
            var alreadyFavorited = await _dbContext.FavoritedAnimals
                .AnyAsync(f => f.UserId == userId && f.AnimalId == animalId);

            if (alreadyFavorited)
            {
                return false;
            }

            var favoriteEntity = new FavoritedAnimalsEntity
            {
                UserId = userId,
                AnimalId = animalId
            };

            try
            {
                _dbContext.FavoritedAnimals.Add(favoriteEntity);

                var changes = await _dbContext.SaveChangesAsync();

                return changes > 0;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to add animal to favorites.");
                return false;
            }
        }

        public async Task<bool> RemoveFavoriteAnimalAsync(int userId, int animalId)
        {
            // find the favorite record belonging to this user and animal
            var favoriteEntity = await _dbContext.FavoritedAnimals
                .FirstOrDefaultAsync(f => f.UserId == userId && f.AnimalId == animalId);

            if (favoriteEntity == null)
            {
                return false;
            }

            try
            {
                _dbContext.FavoritedAnimals.Remove(favoriteEntity);

                await _dbContext.SaveChangesAsync();

                return true;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to remove animal from favorites.");
                return false;
            }
        }

        // converts the database animal entity into the domain animal model
        private Animal MapToDomainAnimal(AnimalEntity animalEntity)
        {
            Animal domainAnimal = new Animal
            {
                Vaccinations = new List<AnimalVaccination>(),
                DietaryRestrictions = new List<AnimalDietaryRestriction>(),

                Id = animalEntity.AnimalId,
                Name = animalEntity.Name,
                Species = animalEntity.Species,
                Gender = animalEntity.Gender,
                Weight = animalEntity.Weight,
                DateOfBirth = animalEntity.DateOfBirth,
                Description = animalEntity.Description,
                Breed = animalEntity.Breed,
                IsFixed = animalEntity.IsFixed,
                SpecialCareDetails = animalEntity.SpecialCareDetails,
                Status = animalEntity.Status,
                BehavioralDetails = animalEntity.BehavioralDetails,
                ImageUrl = animalEntity.ImageUrl == null ? "" : animalEntity.ImageUrl
            };

            foreach (var vaccinationEnt in animalEntity.Vaccinations)
            {
                var domainVaccination = new AnimalVaccination
                {
                    Id = vaccinationEnt.VaccId,
                    VaccName = vaccinationEnt.VaccName,
                    DoseGivenMl = vaccinationEnt.DoseGivenMl,
                    ReasonAdministered = vaccinationEnt.ReasonAdministered,
                    AdministeredDate = vaccinationEnt.AdministeredDate
                };

                domainAnimal.Vaccinations.Add(domainVaccination);
            }

            foreach (var dietRestrEnt in animalEntity.DietaryRestrictions)
            {
                var domainRestriction = new AnimalDietaryRestriction
                {
                    Id = dietRestrEnt.RestrictionId,
                    RestrictionName = dietRestrEnt.RestrictionName,
                    Details = dietRestrEnt.Details
                };

                domainAnimal.DietaryRestrictions.Add(domainRestriction);
            }

            return domainAnimal;
        }
    }
}
