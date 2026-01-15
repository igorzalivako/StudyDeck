using StudyDeck.Domain.Entities;
using StudyDeck.Domain.Interfaces;

namespace StudyDeck.Domain.Services
{
    public class Sm2Algorithm : ISpacedRepetitionAlgorithm
    {
        public NextReviewInfo CalculateNextReview(Review currentReview, int quality)
        {
            if (quality < 0 || quality > 5)
                throw new ArgumentOutOfRangeException(nameof(quality), "Quality must be between 0 and 5");

            var nextReview = new NextReviewInfo
            {
                EaseFactor = currentReview.EaseFactor,
                Repetitions = currentReview.Repetitions
            };

            if (quality < 3) // Wrong answer
            {
                nextReview.Repetitions = 0;
                nextReview.IntervalDays = 1;
            }
            else // Right answer
            {
                nextReview.Repetitions++;

                if (nextReview.Repetitions == 1)
                    nextReview.IntervalDays = 1;
                else if (nextReview.Repetitions == 2)
                    nextReview.IntervalDays = 6;
                else
                    nextReview.IntervalDays = (int)Math.Round(currentReview.IntervalDays * nextReview.EaseFactor);

                // Update easiness factor according to SM-2
                nextReview.EaseFactor = currentReview.EaseFactor +
                    (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

                // Minimal easiness factor
                nextReview.EaseFactor = Math.Max(1.3, nextReview.EaseFactor);
            }

            nextReview.NextReviewAt = DateTime.UtcNow.AddDays(nextReview.IntervalDays);
            return nextReview;
        }
    }
}
