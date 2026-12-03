//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;
using AnimalShelterApplication.Server.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AnimalShelterApplication.Server.Controllers
{
    // every endpoint in here needs a signed in user and most of them also need that user to be an admin
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AdminController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IAnimalService _animalService;
        private readonly IAdoptionApplicationService _applicationService;
        private readonly IVolunteerEventService _volunteerEventService;


        public AdminController(IUserService userService, IAnimalService animalService, IAdoptionApplicationService applicationService, IVolunteerEventService eventService)
        {
            _userService = userService;
            _animalService = animalService;
            _applicationService = applicationService;
            _volunteerEventService = eventService;
        }


        // any signed in user can ask this and it only tells them about themselves
        // the website uses it to decide if the admin link should be shown
        [HttpGet("IsAdmin")]
        public async Task<ActionResult<bool>> IsAdminAsync()
        {
            var isAdmin = await IsCurrentUserAdminAsync();
            return Ok(isAdmin);
        }



        // Volunteer Event endpoints ------------------------------------------------------

        [HttpDelete("Events/{eventId}")]
        public async Task<ActionResult> DeleteEventAsync(int eventId)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasDeleted = await _volunteerEventService.DeleteEventAsync(eventId);

            if (wasDeleted)
            {
                return Ok();
            }

            return BadRequest();
        }

        [HttpPut("Events/{eventId}")]
        public async Task<ActionResult> UpdateEventAsync(VolunteerEvent vEvent)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasUpdated = await _volunteerEventService.UpdateEventAsyc(vEvent);

            if (wasUpdated)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }

        [HttpPost("Events")]
        public async Task<ActionResult> CreateEventAsync(VolunteerEvent vEvent)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasCreated = await _volunteerEventService.CreateEventAsync(vEvent);

            if (wasCreated)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }


        //---------------------------------------------------------------------------------






        // Application endpoints ------------------------------------------------------
        [HttpGet("Applications")]
        public async Task<ActionResult<List<AdoptionApplication>>> GetAllApplicationsAsync()
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var applications = await _applicationService.GetAllApplicationsAsync();

            return Ok(applications);
        }


        [HttpDelete("Applications/{applicationId}")]
        public async Task<ActionResult> DeleteApplicationAsync(int applicationId)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasDeleted = await _applicationService.DeleteApplicationAsync(applicationId);

            if (wasDeleted)
            {
                return Ok();
            }

            return BadRequest();
        }

        [HttpPut("Applications/{applicationId}/Status")]
        public async Task<ActionResult> UpdateApplicationStatusAsync(
            int applicationId,
            ApplicationStatusRequest request)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasUpdated = await _applicationService.UpdateApplicationStatusAsync(
                applicationId, request.Status);

            if (wasUpdated)
            {
                return Ok();
            }

            return BadRequest();
        }
        // -------------------------------------------------------------------------------



        //Animal endpoints ---------------------------------------------------------------
        [HttpPost("Animals")]
        public async Task<ActionResult> CreateAnimalAsync(AnimalRequest request)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                // 403 means we know who you are but you are not allowed to do this
                return Forbid();
            }

            Animal animal = MapToAnimal(request);

            var wasAdded = await _animalService.AddAnimalAsync(animal);
            if (wasAdded)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }


        [HttpPut("Animals/{animalId}")]
        public async Task<ActionResult> UpdateAnimalAsync(int animalId, AnimalRequest request)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            Animal animal = MapToAnimal(request);

            // the id comes from the url so the request cannot pretend to be a different animal
            animal.Id = animalId;

            var wasUpdated = await _animalService.UpdateAnimalAsync(animal);
            if (wasUpdated)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }


        [HttpPut("Animals/{animalId}/Status")]
        public async Task<ActionResult> UpdateAnimalStatusAsync(int animalId, AnimalStatusRequest request)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasUpdated = await _animalService.UpdateAnimalStatusAsync(animalId, request.Status);
            if (wasUpdated)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }


        [HttpDelete("Animals/{animalId}")]
        public async Task<ActionResult> DeleteAnimalAsync(int animalId)
        {
            if (!await IsCurrentUserAdminAsync())
            {
                return Forbid();
            }

            var wasDeleted = await _animalService.DeleteAnimalAsync(animalId);
            if (wasDeleted)
            {
                return Ok();
            }
            else
            {
                return BadRequest();
            }
        }

        //-------------------------------------------------------------------------




        // every admin endpoint calls this first
        private async Task<bool> IsCurrentUserAdminAsync()
        {
            // the user comes from the token and the role comes from our database
            var clerkUserId = User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(clerkUserId))
            {
                return false;
            }

            return await _userService.IsAdminAsync(clerkUserId);
        }

        private Animal MapToAnimal(AnimalRequest request)
        {
            return new Animal
            {
                Name = request.Name,
                Species = request.Species,
                Breed = request.Breed,
                Gender = request.Gender,
                Weight = request.Weight,
                DateOfBirth = request.DateOfBirth,
                Description = request.Description,
                Status = request.Status,
                IsFixed = request.IsFixed,

                // optional fields that were left blank become empty text
                ImageUrl = request.ImageUrl ?? "",
                BehavioralDetails = request.BehavioralDetails ?? "",
                SpecialCareDetails = request.SpecialCareDetails ?? ""
            };
        }
    }
}