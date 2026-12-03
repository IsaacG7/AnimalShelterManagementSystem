//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;
using AnimalShelterApplication.Infrastructure.Data;
using AnimalShelterApplication.Infrastructure.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AnimalShelterApplication.Infrastructure
{
    public class VolunteerEventRepository : IVolunteerEventRepository
    {
        private AnimalShelterDbContext _dbContext;
        private ILogger<VolunteerEventRepository> _logger;

        public VolunteerEventRepository(AnimalShelterDbContext dbContext, ILogger<VolunteerEventRepository> logger)
        {
            _dbContext = dbContext;
            _logger = logger;
        }

        public async Task<bool> CreateVolunteerEventAsync(VolunteerEvent vEvent)
        {
            VolunteerEventEntity eventEntity = MapToEntityEvent(vEvent);

            try
            {
                _dbContext.Add(eventEntity);
                var changes = await _dbContext.SaveChangesAsync();
                return changes > 0;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to create event record.");
                return false;
            }
        }

        

        public async Task<bool> DeleteVolunteerEventAsync(int eventId)
        {
            var eventEntity = await _dbContext.VolunteerEvents.FirstOrDefaultAsync(e => e.Id == eventId);

            if (eventEntity == null)
            {
                return false;
            }

            try
            {
                _dbContext.Remove(eventEntity);
                var changes = await _dbContext.SaveChangesAsync();
                return changes > 0;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Failed to delete event record.");
                return false;
            }
        }

        public async Task<List<VolunteerEvent>> GetAllVolunteerEventsAsync()
        {
            var events = new List<VolunteerEvent>();


           List<VolunteerEventEntity> eventEntities = await _dbContext.VolunteerEvents.AsNoTracking().ToListAsync();

            foreach (var eventEntity in eventEntities) {
                events.Add(MapToDomainEvent(eventEntity)); // convert all entites to domain objects and add them to our list
            }

            return events;
        }

        public async Task<bool> UpdateVolunteerEventAsyc(VolunteerEvent vEvent)
        {
            // find the existing event so we can change it
            var eventEntity = await _dbContext.VolunteerEvents.FirstOrDefaultAsync(e => e.Id == vEvent.Id);

            if (eventEntity == null)
            {
                return false;
            }
            CopyEventValuesToEntity(vEvent, eventEntity);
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

        public VolunteerEvent MapToDomainEvent(VolunteerEventEntity entity)
        {
            return new VolunteerEvent
            {
                Id = entity.Id,
                Name = entity.Name,
                Description = entity.Description,
                StartDate = entity.StartDate,
                EndDate = entity.EndDate,
            };

        }
        public VolunteerEventEntity MapToEntityEvent(VolunteerEvent vEvent)
        {
            return new VolunteerEventEntity
            {
                Name = vEvent.Name,
                Description = vEvent.Description,
                StartDate = vEvent.StartDate,
                EndDate = vEvent.EndDate,
                DateCreated = DateTime.UtcNow
            };
        }

        private void CopyEventValuesToEntity(VolunteerEvent vEvent, VolunteerEventEntity volunteerEventEntity)
        {
            volunteerEventEntity.Name = vEvent.Name;
            volunteerEventEntity.Description = vEvent.Description;
            volunteerEventEntity.StartDate = vEvent.StartDate;
            volunteerEventEntity.EndDate = vEvent.EndDate;
        }


    }
}
