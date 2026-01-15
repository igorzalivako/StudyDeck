using Microsoft.EntityFrameworkCore;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Infrastructure.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options) { }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Deck> Decks { get; set; } = null!;
        public DbSet<Card> Cards { get; set; } = null!;
        public DbSet<Tag> Tags { get; set; } = null!;
        public DbSet<Review> Reviews { get; set; } = null!;
        public DbSet<DeckShare> DeckShares { get; set; } = null!;
    }


}
