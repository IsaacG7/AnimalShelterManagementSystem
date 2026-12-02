using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Application
{
    public class VolunteerEventService : IVolunteerEventService
    {

        private readonly IVolunteerEventRepository _repo;

        public VolunteerEventService(IVolunteerEventRepository repo)
        {
            _repo = repo;
        }
        public async Task<bool> CreateEventAsync(VolunteerEvent vEvent)
        {
            bool wasSuccessfull = await _repo.CreateVolunteerEventAsync(vEvent);

            return wasSuccessfull;

        }

        public async Task<bool> DeleteEventAsync(int eventId)
        {
            bool wasSuccessfull = await _repo.DeleteVolunteerEventAsync(eventId);

            return wasSuccessfull;

        }

        public async Task<List<VolunteerEvent>> GetAllEventsAsync()
        {
            List<VolunteerEvent> events = await _repo.GetAllVolunteerEventsAsync();

            return events;
        }

        public async Task<bool> UpdateEventAsyc(VolunteerEvent vEvent)
        {
            bool wasSuccessfull = await _repo.UpdateVolunteerEventAsyc(vEvent);

            return wasSuccessfull;
        }
    }
}
