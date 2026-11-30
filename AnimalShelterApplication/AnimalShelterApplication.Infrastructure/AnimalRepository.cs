//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Enums;
using AnimalShelterApplication.Domain.Models;
using AnimalShelterApplication.Infrastructure.Data;
using AnimalShelterApplication.Infrastructure.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Infrastructure
{
    public class AnimalRepository : IAnimalRepository
    {
        private AnimalShelterDbContext _dbContext;
        private ILogger<AnimalRepository> _logger;

        public AnimalRepository(AnimalShelterDbContext dbContext, ILogger<AnimalRepository> logger)
        {
            _dbContext = dbContext;
            _logger = logger;
        }

        public async Task<IReadOnlyCollection<Animal>> RetrieveAllAnimalsAsync()
        {
            var domainAnimals = new List<Animal>();

            var animalEntites = await _dbContext.Animals
                .AsNoTracking()
                .ToListAsync();

            foreach (var animal in animalEntites)
            {
                domainAnimals.Add(MapToDomainAnimal(animal));
            }

            IReadOnlyCollection<Animal> animals = domainAnimals;

            return animals;
        }

        public async Task<bool> CreateAnimalAsync(Animal animal)
        {
            // make a new entity and fill it with the values from the animal
            var animalEntity = new AnimalEntity();
            CopyAnimalValuesToEntity(animal, animalEntity);

            try
            {
                _dbContext.Add(animalEntity);
                var changes = await _dbContext.SaveChangesAsync();
                return changes > 0;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to create animal record.");
                return false;
            }
        }

        public async Task<bool> UpdateAnimalAsync(Animal animal)
        {
            // find the existing animal so we can change it
            var animalEntity = await _dbContext.Animals.FirstOrDefaultAsync(a => a.AnimalId == animal.Id);

            if (animalEntity == null)
            {
                return false;
            }

            CopyAnimalValuesToEntity(animal, animalEntity);

            try
            {
                // save returns 0 when nothing changed so we do not check the count here
                await _dbContext.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to update animal record.");
                return false;
            }
        }

        public async Task<bool> UpdateAnimalStatusAsync(int animalId, AnimalAdptStatus status)
        {
            var animalEntity = await _dbContext.Animals.FirstOrDefaultAsync(a => a.AnimalId == animalId);

            if (animalEntity == null)
            {
                return false;
            }

            animalEntity.Status = status;

            try
            {
                await _dbContext.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to update animal status.");
                return false;
            }
        }

        public async Task<bool> DeleteAnimalAsync(int animalId)
        {
            var animalEntity = await _dbContext.Animals.FirstOrDefaultAsync(a => a.AnimalId == animalId);

            if (animalEntity == null)
            {
                return false;
            }

            try
            {
                // the database deletes the applications and medical records that belong to this animal
                _dbContext.Remove(animalEntity);
                await _dbContext.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to delete animal record.");
                return false;
            }
        }

        // create and update both use this so the fields can never get out of sync
        private void CopyAnimalValuesToEntity(Animal animal, AnimalEntity animalEntity)
        {
            animalEntity.Name = animal.Name;
            animalEntity.Species = animal.Species;
            animalEntity.Breed = animal.Breed;
            animalEntity.Gender = animal.Gender;
            animalEntity.Weight = animal.Weight;
            animalEntity.DateOfBirth = animal.DateOfBirth;
            animalEntity.Description = animal.Description;
            animalEntity.Status = animal.Status;
            animalEntity.IsFixed = animal.IsFixed;

            // these columns cannot be null in the database so a missing value becomes empty text
            animalEntity.BehavioralDetails = animal.BehavioralDetails ?? "";
            animalEntity.SpecialCareDetails = animal.SpecialCareDetails ?? "";

            // the image column can be null so a blank link is saved as null
            animalEntity.ImageUrl = string.IsNullOrWhiteSpace(animal.ImageUrl) ? null : animal.ImageUrl;
        }

        private Animal MapToDomainAnimal(AnimalEntity animalEntity)
        {
            Animal domainAnimal = new Animal
            {
                Vaccinations = new List<AnimalVaccination>(),
                DietaryRestrictions = new List<AnimalDietaryRestriction>(),

                Id = animalEntity.AnimalId,
                Name = animalEntity.Name,
                Species = animalEntity.Species,
                Gender = animalEntity.Gender,
                Weight = animalEntity.Weight,
                DateOfBirth = animalEntity.DateOfBirth,
                Description = animalEntity.Description,
                Breed = animalEntity.Breed,
                IsFixed = animalEntity.IsFixed,
                SpecialCareDetails = animalEntity.SpecialCareDetails,
                Status = animalEntity.Status,
                BehavioralDetails = animalEntity.BehavioralDetails,
                ImageUrl = animalEntity?.ImageUrl == null ? "" : animalEntity.ImageUrl,
            };

            foreach (var vaccinationEnt in animalEntity.Vaccinations)
            {
                var domainVaccination = new AnimalVaccination
                {
                    Id = vaccinationEnt.VaccId,
                    VaccName = vaccinationEnt.VaccName,
                    DoseGivenMl = vaccinationEnt.DoseGivenMl,
                    ReasonAdministered = vaccinationEnt.ReasonAdministered,
                    AdministeredDate = vaccinationEnt.AdministeredDate
                };

                domainAnimal.Vaccinations.Add(domainVaccination);
            }

            foreach (var dietRestrEnt in animalEntity.DietaryRestrictions)
            {
                var domainRestriction = new AnimalDietaryRestriction
                {
                    Id = dietRestrEnt.RestrictionId,
                    RestrictionName = dietRestrEnt.RestrictionName,
                    Details = dietRestrEnt.Details
                };

                domainAnimal.DietaryRestrictions.Add(domainRestriction);
            }

            return domainAnimal;
        }
    }
}