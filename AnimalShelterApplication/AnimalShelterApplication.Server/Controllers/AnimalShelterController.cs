using AnimalShelterApplication.Application;
using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;
using AnimalShelterApplication.Server.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AnimalShelterApplication.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnimalShelterController : ControllerBase
    {
        private readonly IAnimalService _animalService;
        private readonly IUserService _userService;
        private readonly IAdoptionApplicationService _applicationService;

        public AnimalShelterController(IAnimalService animalService, IUserService user, IAdoptionApplicationService applicationService)
        {
            _animalService = animalService;
            _userService = user;
            _applicationService = applicationService;
        }


        [Authorize]
        [HttpPost("newUser")]
        public async Task<ActionResult> CreateUserAsync(NewUser newUser)
        {
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return Unauthorized();
            }

            User user = MapToUser(newUser);

            user.ClerkUserId = clerkUserId;

            var wasAdded = await _userService.AddUserAsync(user);
            if (wasAdded)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }


        [Authorize]
        [HttpPost("AdptApplication")]
        public async Task<ActionResult> CreateAdoptionApplicationAsync(NewAdoptionApplication newApplication)
        {
            // the user comes from the token, never from the request body
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return Unauthorized();
            }

            // 409 Conflict tells the client the request was fine but clashes with existing data
            var alreadyApplied = await _applicationService.HasAlreadyAppliedAsync(clerkUserId, newApplication.AnimalId);

            if (alreadyApplied)
            {
                return Conflict();
            }

            AdoptionApplication application = MapToAdoptionApplication(newApplication);

            var wasSubmitted = await _applicationService.SubmitApplicationAsync(clerkUserId, application);
            if (wasSubmitted)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }


        [HttpGet("Animals")]
        public async Task<ActionResult<List<Animal>>> GetAnimalsAsync()
        {
            var animals = await _animalService.GetAllAnimalsAsync();
            return Ok(animals);

            //{
            //    new Animal
            //    {
            //        Id = 1,
            //        Name = "Bently",
            //        Species = "Dog",
            //        Breed = "Corgi",
            //        Gender = "Male",
            //        Weight = 39.2f,
            //        DateOfBirth = new DateOnly(2026, 5, 10),
            //        Description = "A friendly and energetic dog who loves playing fetch."
            //    },

            //    new Animal
            //    {
            //        Id = 2,
            //        Name = "Luna",
            //        Species = "Cat",
            //        Breed = "Domestic Shorthair",
            //        Gender = "Female",
            //        Weight = 5,
            //        DateOfBirth = new DateOnly(2023, 2, 15),
            //        Description = "A gentle cat who enjoys cuddles and sunny windowsills."
            //    },

            //    new Animal
            //    {
            //        Id = 3,
            //        Name = "Max",
            //        Species = "Dog",
            //        Breed = "German Shepherd",
            //        Gender = "Male",
            //        Weight = 80,
            //        DateOfBirth = new DateOnly(2021, 8, 20),
            //        Description = "An intelligent and loyal dog looking for a loving home."
            //    }
            //};

        }



        private User MapToUser(NewUser newUser)
        {
            return new User
            {
                FirstName = newUser.FirstName,
                LastName = newUser.LastName,
                UserGroup = newUser.IsVolunteer ? Domain.Enums.UserGroup.Volunteer : Domain.Enums.UserGroup.Customer,
                PhoneNumber = newUser.PhoneNumber,
                DateOfBirth = newUser.DateOfBirth,
                Email = newUser.Email,
            };
        }

        private AdoptionApplication MapToAdoptionApplication(NewAdoptionApplication newApplication)
        {
            var application = new AdoptionApplication
            {
                AnimalId = newApplication.AnimalId,
                YearsOfPetExperience = newApplication.YearsOfPetExperience,
                HomeType = newApplication.HomeType,
                NumOfHomeOccupants = newApplication.NumOfHomeOccupants
            };

            foreach (var pet in newApplication.CurrentOwnedPets)
            {
                var ownedPet = new ApplicantsOwnedPet
                {
                    Name = pet.Name,
                    Breed = pet.Breed,
                    Gender = pet.Gender,
                    DateOfBirth = pet.DateOfBirth
                };

                application.CurrentPets.Add(ownedPet);
            }

            return application;
        }
    }
}