using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IAdoptionApplicationRepository
    {
        Task<bool> CreateApplicationAsync(AdoptionApplication application);

        // true if this user already has a pending or approved application for this animal
        Task<bool> ApplicationExistsAsync(int adopterUserId, int animalId);

        Task<List<AdoptionApplication>> GetApplicationsByUserIdAsync(int adopterUserId);
        Task<List<AdoptionApplication>> GetAllApplicationsAsync();
        Task<bool> UpdateApplicationStatusAsync(int applicationId, AdptApplicationStatus status);
        
        Task<bool> DeleteApplicationAsync(int applicationId);
    }
}