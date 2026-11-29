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

        public async Task<List<AdoptionApplication>> GetApplicationsByUserIdAsync(int adopterUserId)
        {
            // get this users applications along with their pets
            // the highest id is the newest so we sort by that
            var applicationEntities = await _dbContext.AdoptionApplications
                .AsNoTracking()
                .Include(a => a.CurrentOwnedPets)
                .Where(a => a.AdopterUserId == adopterUserId)
                .OrderByDescending(a => a.ApplicationId)
                .ToListAsync();

            // collect the ids of the animals these applications are for
            var animalIds = new List<int>();

            foreach (var applicationEntity in applicationEntities)
            {
                animalIds.Add(applicationEntity.AnimalId);
            }

            // get just those animals so we can show their names
            var animalEntities = await _dbContext.Animals
                .AsNoTracking()
                .Where(a => animalIds.Contains(a.AnimalId))
                .ToListAsync();

            var applications = new List<AdoptionApplication>();

            foreach (var applicationEntity in applicationEntities)
            {
                var application = MapEntityToDomainApplication(applicationEntity);

                // match the animal by id to get its name
                var animalEntity = animalEntities.FirstOrDefault(a => a.AnimalId == applicationEntity.AnimalId);

                if (animalEntity != null)
                {
                    application.AnimalName = animalEntity.Name;
                }

                applications.Add(application);
            }

            return applications;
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

        private AdoptionApplication MapEntityToDomainApplication(AdoptionApplicationEntity applicationEntity)
        {
            var application = new AdoptionApplication
            {
                Id = applicationEntity.ApplicationId,
                AdopterUserId = applicationEntity.AdopterUserId,
                AnimalId = applicationEntity.AnimalId,
                ApplicationStatus = applicationEntity.ApplicationStatus,
                ApplicationSubmissionDate = applicationEntity.ApplicationSubmissionDate,
                YearsOfPetExperience = applicationEntity.YearsOfPetExperience,
                HomeType = applicationEntity.HomeType,
                NumOfHomeOccupants = applicationEntity.NumOfHomeOccupants
            };

            foreach (var petEntity in applicationEntity.CurrentOwnedPets)
            {
                var pet = new ApplicantsOwnedPet
                {
                    Id = petEntity.Id,
                    ApplicationId = petEntity.ApplicationId,
                    Name = petEntity.Name,
                    Breed = petEntity.Breed,
                    Gender = petEntity.Gender,
                    DateOfBirth = petEntity.DateOfBirth
                };

                application.CurrentPets.Add(pet);
            }

            return application;
        }
    }
}