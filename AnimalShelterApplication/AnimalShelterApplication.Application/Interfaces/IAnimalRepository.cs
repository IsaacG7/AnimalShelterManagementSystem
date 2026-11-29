using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IAnimalRepository
    {
        Task<IReadOnlyCollection<Animal>> RetrieveAllAnimalsAsync();

        // adds a new animal and returns true if it was saved
        Task<bool> CreateAnimalAsync(Animal animal);

        // updates the animal with the same id and returns false if there is no such animal
        Task<bool> UpdateAnimalAsync(Animal animal);

        // changes only the adoption status of an animal and returns false if there is no such animal
        Task<bool> UpdateAnimalStatusAsync(int animalId, AnimalAdptStatus status);

        // deletes the animal and returns false if there is no such animal
        // the database also deletes its applications and medical records
        Task<bool> DeleteAnimalAsync(int animalId);
    }
}