//Made by Isaac Godsey and Alexander Livingston
using AnimalShelterApplication.Application;
using AnimalShelterApplication.Application.Interfaces;
using AnimalShelterApplication.Infrastructure;
using AnimalShelterApplication.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // send enums to the client as text like Pending instead of numbers like 0
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddScoped<IAnimalService, AnimalService>();
builder.Services.AddScoped<IAnimalRepository, AnimalRepository>();

builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IUserRepository, UserRepository>();

builder.Services.AddScoped<IAdoptionApplicationService, AdoptionApplicationService>();
builder.Services.AddScoped<IAdoptionApplicationRepository, AdoptionApplicationRepository>();

// favorites services and repositories
builder.Services.AddScoped<IFavoritedAnimalsService, FavoritedAnimalsService>();
builder.Services.AddScoped<IFavoritedAnimalsRepository, FavoritedAnimalsRepository>();

builder.Services.AddScoped<IVolunteerEventRepository, VolunteerEventRepository>();
builder.Services.AddScoped<IVolunteerEventService, VolunteerEventService>();


builder.Services.AddDbContext<AnimalShelterDbContext>(optionsBuilder =>
{
    optionsBuilder.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"));
});

//configuring the JWT authentication service
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = builder.Configuration["Clerk:Authority"];
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,

        };
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// warm up the database when the app starts so the first visitor does not have to wait
// the first connection has to get an azure token and build the entity framework model and that takes a while
using (var scope = app.Services.CreateScope())
{
    try
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<AnimalShelterDbContext>();
        await dbContext.Animals.AsNoTracking().AnyAsync();
    }
    catch (Exception ex)
    {
        // a failed warm up must never stop the app from starting
        app.Logger.LogWarning(ex, "Database warm up failed.");
    }
}

app.UseDefaultFiles();
app.MapStaticAssets();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
