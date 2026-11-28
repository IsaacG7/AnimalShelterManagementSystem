namespace AnimalShelterApplication.Server.DTOs
{
    public class NewAdoptionApplication
    {
        public int AnimalId { get; set; }
        public int YearsOfPetExperience { get; set; }
        public string HomeType { get; set; }
        public int NumOfHomeOccupants { get; set; }
        public List<NewApplicantPet> CurrentOwnedPets { get; set; } = new List<NewApplicantPet>();
    }

    public class NewApplicantPet
    {
        public string Name { get; set; }
        public string Breed { get; set; }
        public string Gender { get; set; }
        public DateOnly DateOfBirth { get; set; }
    }
}