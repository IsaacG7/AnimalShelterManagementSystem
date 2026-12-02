//Made by Isaac Godsey and Alexander Livingston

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
        private readonly IFavoritedAnimalsService _favoriteService;
        private readonly IVolunteerEventService _volunteerEventService;

        public AnimalShelterController(
            IAnimalService animalService,
            IUserService user,
            IAdoptionApplicationService applicationService,
            IFavoritedAnimalsService favoriteService,
            IVolunteerEventService volunteerService
            )
        {
            _animalService = animalService;
            _userService = user;
            _applicationService = applicationService;
            _favoriteService = favoriteService;
            _volunteerEventService = volunteerService;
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


        [Authorize]
        [HttpGet("MyAdptApplications")]
        public async Task<ActionResult<List<AdoptionApplication>>> GetMyApplicationsAsync()
        {
            // the user comes from the token so people can only ever see their own applications
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return Unauthorized();
            }

            var applications = await _applicationService.GetUserApplicationsAsync(clerkUserId);
            return Ok(applications);
        }


        // retrieves all animals favorited by the signed in user
        [Authorize]
        [HttpGet("MyFavoriteAnimals")]
        public async Task<ActionResult<List<Animal>>> GetMyFavoriteAnimalsAsync()
        {
            // the user comes from the token so people can only see their own favorites
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return Unauthorized();
            }

            var favoriteAnimals = await _favoriteService.GetUserFavoriteAnimalsAsync(clerkUserId);

            return Ok(favoriteAnimals);
        }


        // adds an animal to the signed in user's favorites
        [Authorize]
        [HttpPost("MyFavoriteAnimals/{animalId:int}")]
        public async Task<ActionResult> AddFavoriteAnimalAsync(int animalId)
        {
            // get the user from the token instead of trusting the client
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return Unauthorized();
            }

            var wasAdded = await _favoriteService.AddFavoriteAnimalAsync(clerkUserId, animalId);

            if (wasAdded)
            {
                return Ok();
            }
            else
            {
                return Conflict("Animal could not be added to favorites.");
            }
        }


        // removes an animal from the signed in user's favorites
        [Authorize]
        [HttpDelete("MyFavoriteAnimals/{animalId:int}")]
        public async Task<ActionResult> RemoveFavoriteAnimalAsync(int animalId)
        {
            // get the user from the token instead of trusting the client
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return Unauthorized();
            }

            var wasRemoved = await _favoriteService.RemoveFavoriteAnimalAsync(clerkUserId, animalId);

            if (wasRemoved)
            {
                return Ok();
            }
            else
            {
                return NotFound();
            }
        }


        [HttpGet("Animals")]
        public async Task<ActionResult<List<Animal>>> GetAnimalsAsync()
        {
            var animals = await _animalService.GetAllAnimalsAsync();
            return Ok(animals);
        }

        [HttpGet("Events")]
        public async Task<ActionResult<List<VolunteerEvent>>> GetEventsAsync()
        {
            var events = await _volunteerEventService.GetAllEventsAsync();

            if(events != null)
            {
                return Ok(events);
            }
            else
            {
                return BadRequest();
            }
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
