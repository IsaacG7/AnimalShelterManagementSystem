using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<bool> CreateUserAsync(User user);

        // returns the database id of the user with this clerk id, or null if there isn't one
        Task<int?> GetUserIdByClerkIdAsync(string clerkUserId);

        // true if the user with this clerk id is in the admin group
        Task<bool> IsAdminAsync(string clerkUserId);
    }
}