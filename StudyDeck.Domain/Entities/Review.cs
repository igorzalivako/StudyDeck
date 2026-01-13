using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class Review
    {
        public Guid Id { get; private set; } = Guid.NewGuid();

        public Guid UserId { get; private set; }

        public Guid CardId { get; private set; }

        public DateTime? LastReviewedAt { get; private set; }

        public DateTime NextReviewAt { get; private set; } = DateTime.UtcNow;

        public int Repetitions { get; private set; } = 0;

        public double EaseFactor { get; private set; } = 2.5; // SM-2 default

        public int IntervalDays { get; private set; } = 0;

        // Navigation
        public User? User { get; private set; }

        public Card? Card { get; private set; }

        private Review() { }

        public Review(Guid userId, Guid cardId)
        {
            UserId = userId;
            CardId = cardId;
            NextReviewAt = DateTime.UtcNow;
        }

        // Простая реализация SM-2; quality 0..5
        public void ApplySm2(int quality, DateTime reviewedAt)
        {
            if (quality < 0 || quality > 5)
            {
                throw new ArgumentOutOfRangeException(nameof(quality));
            }
            LastReviewedAt = reviewedAt;

            if (quality < 3)
            {
                Repetitions = 0;
                IntervalDays = 1;
            }
            else
            {
                Repetitions++;
                if (Repetitions == 1) IntervalDays = 1;
                else if (Repetitions == 2) IntervalDays = 6;
                else IntervalDays = (int)Math.Round(IntervalDays * EaseFactor);
                // обновление EaseFactor
                EaseFactor = Math.Max(1.3, EaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
            }

            NextReviewAt = reviewedAt.AddDays(IntervalDays);
        }
    }
}
