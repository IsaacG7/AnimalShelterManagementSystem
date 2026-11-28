using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;
using AnimalShelterApplication.Infrastructure.Data;
using AnimalShelterApplication.Infrastructure.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AnimalShelterApplication.Infrastructure
{
    public class AdoptionApplicationRepository : IAdoptionApplicationRepository
    {
        private AnimalShelterDbContext _dbContext;
        private ILogger<AdoptionApplicationRepository> _logger;

        public AdoptionApplicationRepository(AnimalShelterDbContext dbContext, ILogger<AdoptionApplicationRepository> logger)
        {
            _dbContext = dbContext;
            _logger = logger;
        }

        public async Task<bool> CreateApplicationAsync(AdoptionApplication application)
        {
            var applicationEntity = MapDomainApplicationToEntity(application);

            try
            {
                // the pets are inside the application entity, so one save inserts the application and its pets together
                _dbContext.Add(applicationEntity);
                var changes = await _dbContext.SaveChangesAsync();
                return changes > 0;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to create adoption application record.");
                return false;
            }
        }

        public async Task<bool> ApplicationExistsAsync(int adopterUserId, int animalId)
        {
            // a denied application does not count, so the user is allowed to apply again
            return await _dbContext.AdoptionApplications
                .AsNoTracking()
                .AnyAsync(a => a.AdopterUserId == adopterUserId
                            && a.AnimalId == animalId
                            && a.ApplicationStatus != AdptApplicationStatus.Denied);
        }

        private AdoptionApplicationEntity MapDomainApplicationToEntity(AdoptionApplication application)
        {
            var applicationEntity = new AdoptionApplicationEntity
            {
                AdopterUserId = application.AdopterUserId,
                AnimalId = application.AnimalId,
                ApplicationStatus = application.ApplicationStatus,
                ApplicationSubmissionDate = application.ApplicationSubmissionDate,
                YearsOfPetExperience = application.YearsOfPetExperience,
                HomeType = application.HomeType,
                NumOfHomeOccupants = application.NumOfHomeOccupants
            };

            foreach (var pet in application.CurrentPets)
            {
                var petEntity = new ApplicantOwnedPetEntity
                {
                    Name = pet.Name,
                    Breed = pet.Breed,
                    Gender = pet.Gender,
                    DateOfBirth = pet.DateOfBirth
                };

                applicationEntity.CurrentOwnedPets.Add(petEntity);
            }

            return applicationEntity;
        }
    }
}