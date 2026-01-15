using StudyDeck.Domain.Entities;

namespace StudyDeck.API.Responses
{
    public class ReviewResponse
    {
        public Guid Id { get; set; }
        
        public DateTime? LastReviewedAt { get; set; }
        
        public DateTime NextReviewAt { get; set; }
        
        public int Repetitions { get; set; }
        
        public double EaseFactor { get; set; }
        
        public int IntervalDays { get; set; }

        public static ReviewResponse FromEntity(Review review)
        {
            return new ReviewResponse
            {
                Id = review.Id,
                LastReviewedAt = review.LastReviewedAt,
                NextReviewAt = review.NextReviewAt,
                Repetitions = review.Repetitions,
                EaseFactor = review.EaseFactor,
                IntervalDays = review.IntervalDays
            };
        }
    }
}
