using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IAnimalService
    {
        Task<IReadOnlyCollection<Animal>> GetAllAnimalsAsync();

        // adds a new animal and returns false if the values are not valid or it could not be saved
        Task<bool> AddAnimalAsync(Animal animal);

        // updates an existing animal and returns false if the values are not valid or the animal does not exist
        Task<bool> UpdateAnimalAsync(Animal animal);

        // changes only the adoption status of an animal
        Task<bool> UpdateAnimalStatusAsync(int animalId, AnimalAdptStatus status);

        // deletes an animal along with its applications and medical records
        Task<bool> DeleteAnimalAsync(int animalId);
    }
}