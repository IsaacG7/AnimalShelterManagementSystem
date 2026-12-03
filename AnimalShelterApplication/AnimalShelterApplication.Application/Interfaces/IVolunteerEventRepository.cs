using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Numerics;
using System.Text;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IVolunteerEventRepository
    {
        Task<List<VolunteerEvent>> GetAllVolunteerEventsAsync();
        Task<bool> DeleteVolunteerEventAsync(int eventId);
        Task<bool> UpdateVolunteerEventAsyc(VolunteerEvent vEvent);
        Task<bool> CreateVolunteerEventAsync(VolunteerEvent vEvent);
    }
}
