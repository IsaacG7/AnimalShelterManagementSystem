//Made by Isaac Godsey and Alexander Livingston

using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Application
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repo;

        public UserService(IUserRepository repo)
        {
            _repo = repo;
        }

        public async Task<bool> AddUserAsync(User user)
        {
            var result = await _repo.CreateUserAsync(user);

            return result;


        }

        public async Task<bool> IsAdminAsync(string clerkUserId)
        {
            // no clerk id means nobody is signed in so they cannot be an admin
            if (string.IsNullOrEmpty(clerkUserId))
            {
                return false;
            }

            return await _repo.IsAdminAsync(clerkUserId);
        }
    }
}