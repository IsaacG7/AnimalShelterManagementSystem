//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;

namespace AnimalShelterApplication.Application
{
    public class AnimalService : IAnimalService
    {
        private readonly IAnimalRepository _repo;

        public AnimalService(IAnimalRepository repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyCollection<Animal>> GetAllAnimalsAsync()
        {
            var animals = await _repo.RetrieveAllAnimalsAsync();

            return animals;


        }

        public async Task<bool> AddAnimalAsync(Animal animal)
        {
            // never save an animal with bad values
            if (!IsValidAnimal(animal))
            {
                return false;
            }

            return await _repo.CreateAnimalAsync(animal);
        }

        public async Task<bool> UpdateAnimalAsync(Animal animal)
        {
            // the same checks as adding so an edit cannot sneak in bad values
            if (!IsValidAnimal(animal))
            {
                return false;
            }

            return await _repo.UpdateAnimalAsync(animal);
        }

        public async Task<bool> UpdateAnimalStatusAsync(int animalId, AnimalAdptStatus status)
        {
            // make sure the status is one of the real statuses
            if (!Enum.IsDefined(typeof(AnimalAdptStatus), status))
            {
                return false;
            }

            return await _repo.UpdateAnimalStatusAsync(animalId, status);
        }

        public async Task<bool> DeleteAnimalAsync(int animalId)
        {
            return await _repo.DeleteAnimalAsync(animalId);
        }

        // checks the animal against the rules of the database before we try to save it
        private bool IsValidAnimal(Animal animal)
        {
            // these fields are required
            if (string.IsNullOrWhiteSpace(animal.Name) ||
                string.IsNullOrWhiteSpace(animal.Species) ||
                string.IsNullOrWhiteSpace(animal.Breed) ||
                string.IsNullOrWhiteSpace(animal.Gender) ||
                string.IsNullOrWhiteSpace(animal.Description))
            {
                return false;
            }

            // text cannot be longer than the database columns allow
            if (animal.Name.Length > 100 ||
                animal.Species.Length > 100 ||
                animal.Breed.Length > 100 ||
                animal.Gender.Length > 100 ||
                animal.Description.Length > 300)
            {
                return false;
            }

            // these fields are optional but still have a length limit
            if ((animal.BehavioralDetails ?? "").Length > 300 ||
                (animal.SpecialCareDetails ?? "").Length > 300 ||
                (animal.ImageUrl ?? "").Length > 300)
            {
                return false;
            }

            // an animal must weigh something
            if (animal.Weight <= 0)
            {
                return false;
            }

            // an animal cannot be born in the future
            if (animal.DateOfBirth > DateOnly.FromDateTime(DateTime.UtcNow))
            {
                return false;
            }

            // the status has to be one of the real statuses
            if (!Enum.IsDefined(typeof(AnimalAdptStatus), animal.Status))
            {
                return false;
            }

            return true;
        }
    }
}