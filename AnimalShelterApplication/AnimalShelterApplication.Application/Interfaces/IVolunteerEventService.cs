using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IVolunteerEventService
    {
        Task<List<VolunteerEvent>> GetAllEventsAsync();
        Task<bool> DeleteEventAsync(int eventId);
        Task<bool> UpdateEventAsyc(VolunteerEvent vEvent);
        Task<bool> CreateEventAsync(VolunteerEvent vEvent);
    }
}
