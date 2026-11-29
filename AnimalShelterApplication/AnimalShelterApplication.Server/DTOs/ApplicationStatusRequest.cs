using AnimalShelterApplication.Domain.Enums;

namespace AnimalShelterApplication.Server.DTOs
{
    public class ApplicationStatusRequest
    {
        public AdptApplicationStatus Status { get; set; }
    }
}