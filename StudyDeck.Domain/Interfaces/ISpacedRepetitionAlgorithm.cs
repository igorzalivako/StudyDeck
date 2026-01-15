using StudyDeck.Domain.Entities;

namespace StudyDeck.Domain.Interfaces
{
    public interface ISpacedRepetitionAlgorithm
    {
        NextReviewInfo CalculateNextReview(Review currentReview, int quality);
    }
}
