using AnimalShelterApplication.Infrastructure.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;

namespace AnimalShelterApplication.Infrastructure.Data.Configurations
{
    public class VolunteerEventEntityConfiguration : IEntityTypeConfiguration<VolunteerEventEntity>
    {
        public void Configure(EntityTypeBuilder<VolunteerEventEntity> builder)
        {
            builder.ToTable("VolunteerEvents");

            builder.HasKey(e => e.Id);

            builder.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(150)
                .IsUnicode(false);

            builder.Property(e => e.Description)
                .IsRequired()
                .HasMaxLength(300)
                .IsUnicode(false);

            builder.Property(e => e.StartDate)
                .IsRequired()
                .HasColumnType("datetime");

            builder.Property(e => e.EndDate)
                .IsRequired()
                .HasColumnType("datetime");

            builder.Property(e => e.DateCreated)
                .IsRequired()
                .HasColumnType("datetime");
        }

    }
}
