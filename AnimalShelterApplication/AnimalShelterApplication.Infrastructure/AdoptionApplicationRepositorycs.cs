//Made by Isaac Godsey and Alexander Livingston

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
        public async Task<List<AdoptionApplication>> GetAllApplicationsAsync()
        {
            var applicationEntities = await _dbContext.AdoptionApplications
                .AsNoTracking()
                .Include(a => a.CurrentOwnedPets)
                .OrderByDescending(a => a.ApplicationId)
                .ToListAsync();

            var userIds = applicationEntities
                .Select(a => a.AdopterUserId)
                .Distinct()
                .ToList();

            var animalIds = applicationEntities
                .Select(a => a.AnimalId)
                .Distinct()
                .ToList();

            var users = await _dbContext.Users
                .AsNoTracking()
                .Where(u => userIds.Contains(u.UserId))
                .ToListAsync();

            var animals = await _dbContext.Animals
                .AsNoTracking()
                .Where(a => animalIds.Contains(a.AnimalId))
                .ToListAsync();

            var applications = new List<AdoptionApplication>();

            foreach (var entity in applicationEntities)
            {
                var application = MapEntityToDomainApplication(entity);

                var user = users.FirstOrDefault(
                    u => u.UserId == entity.AdopterUserId);

                var animal = animals.FirstOrDefault(
                    a => a.AnimalId == entity.AnimalId);

                // These are additional response details, not database columns.
                application.Applicant = user == null
                    ? null
                    : new User
                    {
                        Id = user.UserId,
                        FirstName = user.FirstName,
                        LastName = user.LastName,
                        Email = user.Email,
                        PhoneNumber = user.PhoneNumber
                    };

                application.AnimalName = animal?.Name;

                applications.Add(application);
            }

            return applications;
        }

        public async Task<bool> UpdateApplicationStatusAsync(
    int applicationId,
    AdptApplicationStatus status)
        {
            await using var transaction = await _dbContext.Database.BeginTransactionAsync();

            try
            {
                var application = await _dbContext.AdoptionApplications
                    .FirstOrDefaultAsync(a => a.ApplicationId == applicationId);

                if (application == null)
                {
                    return false;
                }

                application.ApplicationStatus = status;

                await _dbContext.SaveChangesAsync();

                await UpdateAnimalStatusFromApplicationsAsync(application.AnimalId);

                await _dbContext.SaveChangesAsync();

                await transaction.CommitAsync();

                return true;
            }
            catch (DbUpdateException ex)
            {
                await transaction.RollbackAsync();

                _logger.LogError(ex, "Failed to update adoption application status.");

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

        private async Task UpdateAnimalStatusFromApplicationsAsync(int animalId)
        {
            var statuses = await _dbContext.AdoptionApplications
                .Where(a => a.AnimalId == animalId)
                .Select(a => a.ApplicationStatus)
                .ToListAsync();

            var animal = await _dbContext.Animals
                .FirstOrDefaultAsync(a => a.AnimalId == animalId);

            if (animal == null)
            {
                return;
            }

            if (statuses.Contains(AdptApplicationStatus.Approved))
            {
                animal.Status = AnimalAdptStatus.Adopted;
            }
            else if (statuses.Contains(AdptApplicationStatus.Pending))
            {
                animal.Status = AnimalAdptStatus.Pending;
            }
            else
            {
                animal.Status = AnimalAdptStatus.Available;
            }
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


        public async Task<bool> DeleteApplicationAsync(int applicationId)
        {
            await using var transaction = await _dbContext.Database.BeginTransactionAsync();

            try
            {
                var application = await _dbContext.AdoptionApplications
                    .FirstOrDefaultAsync(a => a.ApplicationId == applicationId);

                if (application == null)
                {
                    return false;
                }

                int animalId = application.AnimalId;

                _dbContext.AdoptionApplications.Remove(application);

                await _dbContext.SaveChangesAsync();

                // Recalculate the animal's status after removing the application.
                await UpdateAnimalStatusFromApplicationsAsync(animalId);

                await _dbContext.SaveChangesAsync();

                await transaction.CommitAsync();

                return true;
            }
            catch (DbUpdateException ex)
            {
                await transaction.RollbackAsync();

                _logger.LogError(ex, "Failed to delete adoption application.");

                return false;
            }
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