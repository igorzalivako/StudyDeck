using Microsoft.EntityFrameworkCore;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Infrastructure.Data
{
    public class DeckRepository : EfRepository<Deck>, IDeckRepository
    {
        public DeckRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Deck?> GetByIdAsync(Guid deckId)
        {
            return await _dbSet
                .FirstOrDefaultAsync(d => d.Id == deckId);
        }

        public async Task<Deck?> GetByIdWithCardsAsync(Guid deckId)
        {
            return await _dbSet
                .Where(d => d.Id == deckId)
                .Include(d => d.Cards)
                .AsNoTracking()
                .FirstOrDefaultAsync();
        }

        public async Task<int> GetCardsCountAsync(Guid deckId)
        {
            return await _context.Cards.Where(c => c.DeckId == deckId).CountAsync();
        }

        public async Task<List<Deck>> GetPublicDecksAsync(int page, int pageSize)
        {
            var skip = (page - 1) * pageSize;

            return await _context.Decks
                .Where(d => d.IsPublic)
                .Include(d => d.Owner) 
                .Include(d => d.Tags)
                .OrderByDescending(d => d.CreatedAt) 
                .Skip(skip)
                .Take(pageSize)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<int> GetTotalPublicDecksCountAsync()
        {
            return await _context.Decks
                .Where(d => d.IsPublic)
                .CountAsync();
        }

        public async Task<int> GetTotalUserDecksCountAsync(Guid userId)
        {
            return await _context.Decks
                .Where(d => d.OwnerId == userId)
                .CountAsync();
        }

        public async Task<List<Deck>> GetUserDecksAsync(Guid userId, int page, int pageSize)
        {
            var skip = (page - 1) * pageSize;

            return await _context.Decks
                .Where(d => d.OwnerId == userId)
                .Include(d => d.Tags)
                .OrderByDescending(d => d.CreatedAt) 
                .Skip(skip)
                .Take(pageSize)
                .AsNoTracking() 
                .ToListAsync();
        }
    }
}
