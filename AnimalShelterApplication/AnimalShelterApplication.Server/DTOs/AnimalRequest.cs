using AnimalShelterApplication.Domain.Enums;

namespace AnimalShelterApplication.Server.DTOs
{
    // the animal values the admin form sends when adding or editing an animal
    public class AnimalRequest
    {
        public string Name { get; set; }
        public string Species { get; set; }
        public string Breed { get; set; }
        public string Gender { get; set; }
        public float Weight { get; set; }
        public DateOnly DateOfBirth { get; set; }
        public string? ImageUrl { get; set; }
        public string Description { get; set; }
        public AnimalAdptStatus Status { get; set; }
        public bool IsFixed { get; set; }
        public string? BehavioralDetails { get; set; }
        public string? SpecialCareDetails { get; set; }
    }

    // sent when the admin changes only the status of an animal
    public class AnimalStatusRequest
    {
        public AnimalAdptStatus Status { get; set; }
    }
}