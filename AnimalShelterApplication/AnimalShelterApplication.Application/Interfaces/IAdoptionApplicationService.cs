using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IAdoptionApplicationService
    {
        Task<bool> SubmitApplicationAsync(string clerkUserId, AdoptionApplication application);

        Task<bool> HasAlreadyAppliedAsync(string clerkUserId, int animalId);

        Task<List<AdoptionApplication>> GetUserApplicationsAsync(string clerkUserId);
    }
}