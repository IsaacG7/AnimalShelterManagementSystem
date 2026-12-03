//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application
{
    public class AdoptionApplicationService : IAdoptionApplicationService
    {
        private readonly IAdoptionApplicationRepository _applicationRepo;
        private readonly IUserRepository _userRepo;

        public AdoptionApplicationService(IAdoptionApplicationRepository applicationRepo, IUserRepository userRepo)
        {
            _applicationRepo = applicationRepo;
            _userRepo = userRepo;
        }

        public async Task<bool> SubmitApplicationAsync(string clerkUserId, AdoptionApplication application)
        {
            // find our own user record using the clerk id that came from the token
            var userId = await _userRepo.GetUserIdByClerkIdAsync(clerkUserId);

            if (userId == null)
            {
                return false;
            }

            // basic checks so bad data never reaches the database
            if (application.YearsOfPetExperience < 0 ||
                application.NumOfHomeOccupants < 1 ||
                string.IsNullOrWhiteSpace(application.HomeType))
            {
                return false;
            }

            // a user can only have one active application per animal
            var alreadyApplied = await _applicationRepo.ApplicationExistsAsync(userId.Value, application.AnimalId);

            if (alreadyApplied)
            {
                return false;
            }

            // the server decides these values, the client is not allowed to
            application.AdopterUserId = userId.Value;
            application.ApplicationStatus = AdptApplicationStatus.Pending;
            application.ApplicationSubmissionDate = DateOnly.FromDateTime(DateTime.UtcNow);

            return await _applicationRepo.CreateApplicationAsync(application);
        }

        public async Task<bool> HasAlreadyAppliedAsync(string clerkUserId, int animalId)
        {
            var userId = await _userRepo.GetUserIdByClerkIdAsync(clerkUserId);

            if (userId == null)
            {
                return false;
            }

            return await _applicationRepo.ApplicationExistsAsync(userId.Value, animalId);
        }
        public async Task<List<AdoptionApplication>> GetAllApplicationsAsync()
        {
            return await _applicationRepo.GetAllApplicationsAsync();
        }


        public async Task<bool> DeleteApplicationAsync(int applicationId)
        {
            return await _applicationRepo.DeleteApplicationAsync(applicationId);
        }



        public async Task<bool> UpdateApplicationStatusAsync(
            int applicationId,
            AdptApplicationStatus status)
        {
            if (!Enum.IsDefined(typeof(AdptApplicationStatus), status))
            {
                return false;
            }

            return await _applicationRepo.UpdateApplicationStatusAsync(
                applicationId, status);
        }
        public async Task<List<AdoptionApplication>> GetUserApplicationsAsync(string clerkUserId)
        {
            // turn the clerk id from the token into our own database user id
            var userId = await _userRepo.GetUserIdByClerkIdAsync(clerkUserId);

            // no user record means no applications so send back an empty list
            if (userId == null)
            {
                return new List<AdoptionApplication>();
            }

            return await _applicationRepo.GetApplicationsByUserIdAsync(userId.Value);
        }
    }
}