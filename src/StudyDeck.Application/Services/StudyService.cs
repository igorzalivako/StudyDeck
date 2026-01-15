using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using StudyDeck.Domain.Interfaces;

namespace StudyDeck.Application.Services
{
    public class StudyService : IStudyService
    {
        private readonly ICardRepository _cardRepository;
        private readonly IDeckRepository _deckRepository;
        private readonly ISpacedRepetitionAlgorithm _algorithm;
        private readonly IReviewRepository _reviewRepository;

        public StudyService(
            ICardRepository cardRepository,
            IDeckRepository deckRepository,
            ISpacedRepetitionAlgorithm algorithm,
            IReviewRepository reviewRepository)
        {
            _cardRepository = cardRepository;
            _deckRepository = deckRepository;
            _algorithm = algorithm;
            _reviewRepository = reviewRepository;
        }

        public async Task StartStudySession(Guid deckId, Guid userId)
        {
            await ValidateDeckAccess(deckId, userId);
        }

        public async Task<Card?> GetNextCardForReview(Guid deckId, Guid userId)
        {
            await ValidateDeckAccess(deckId, userId);

            List<Card> dueCards = await GetDueCards(deckId, userId);
            if (dueCards.Count != 0)
            {
                return dueCards.OrderBy(c =>
                {
                    Review? review = c.Reviews.FirstOrDefault(r => r.UserId == userId);
                    return review?.NextReviewAt ?? DateTime.MinValue;
                }).FirstOrDefault();
            }

            var newCards = await GetNewCards(deckId, userId, 1);
            return newCards.FirstOrDefault();
        }

        public async Task SubmitReview(Guid cardId, int quality, Guid userId)
        {
            if (quality < 0 || quality > 5)
            {
                throw new ArgumentOutOfRangeException(nameof(quality), "Quality must be between 0 and 5");
            }

            Card card = await _cardRepository.GetByIdWithReviewsAsync(cardId) ?? throw new ArgumentException("Card not found");

            await ValidateDeckAccess(card.DeckId, userId);

            Review? review = card.Reviews.FirstOrDefault(r => r.UserId == userId);
            var isNewReview = false;

            if (review == null)
            {
                review = new Review(userId, cardId);
                isNewReview = true;
            }

            //  SM-2
            var nextReviewInfo = _algorithm.CalculateNextReview(review, quality);

            // 5. Обновляем Review
            review.LastReviewedAt = DateTime.UtcNow;
            review.NextReviewAt = nextReviewInfo.NextReviewAt;
            review.IntervalDays = nextReviewInfo.IntervalDays;
            review.Repetitions = nextReviewInfo.Repetitions;
            review.EaseFactor = nextReviewInfo.EaseFactor;

            // 6. Сохраняем
            if (isNewReview)
            {
                await _reviewRepository.AddAsync(review);
            }
            else
            {
                await _reviewRepository.UpdateAsync(review);
            }
        }

        public async Task<List<Card>> GetDueCards(Guid deckId, Guid userId)
        {
            await ValidateDeckAccess(deckId, userId);

            var cards = await _cardRepository.GetByDeckIdWithReviewsAsync(deckId);
            var now = DateTime.UtcNow;

            return cards
                .Where(card =>
                {
                    var review = card.Reviews.FirstOrDefault(r => r.UserId == userId);
                    // Card is ready to repeat if:
                    // 1. It has a Review and NextReviewAt came
                    // 2. If it doesn't have Review (a new card)
                    return (review != null && review.NextReviewAt <= now) || (review == null);
                })
                .ToList();
        }

        public async Task<List<Card>> GetNewCards(Guid deckId, Guid userId, int limit = 10)
        {
            await ValidateDeckAccess(deckId, userId);

            var cards = await _cardRepository.GetByDeckIdWithReviewsAsync(deckId);

            return cards
                .Where(card => !card.Reviews.Any(r => r.UserId == userId))
                .Take(limit)
                .ToList();
        }

        public async Task ResetDeckProgress(Guid deckId, Guid userId)
        {
            await ValidateDeckAccess(deckId, userId);

            var reviews = await _reviewRepository.GetUserReviewsForDeckAsync(userId, deckId);

            foreach (var review in reviews)
            {
                await _reviewRepository.RemoveAsync(review);
            }
        }

        public async Task<Review?> GetCardReview(Guid cardId, Guid userId)
        {
            return await _reviewRepository.GetUserReviewForCardAsync(userId, cardId);
        }

        /*public async Task<DailyStudyStats> GetDailyStats(Guid userId, DateTime date)
        {
            var startDate = date.Date;
            var endDate = startDate.AddDays(1);

            var reviews = await _reviewRepository.GetUserReviewsByDateRangeAsync(
                userId, startDate, endDate);

            var cardsStudied = reviews.Count(r => r.LastReviewedAt.HasValue);
            var correctAnswers = reviews.Count(r =>
                r.LastReviewedAt.HasValue &&
                CalculateReviewQuality(r) >= 3);

            return new DailyStudyStats
            {
                Date = date,
                CardsStudied = cardsStudied,
                CorrectAnswers = correctAnswers,
                IncorrectAnswers = cardsStudied - correctAnswers,
                StudyTimeMinutes = CalculateStudyTimeForDate(reviews, date)
            };
        }*/

        // Вспомогательные методы
        private async Task ValidateDeckAccess(Guid deckId, Guid userId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null)
                throw new ArgumentException("Deck not found");

            if (deck.OwnerId != userId && !deck.IsPublic)
                throw new UnauthorizedAccessException("You don't have access to this deck");
        }

        private async Task<int> GetDueCardsCount(Guid deckId, Guid userId)
        {
            var dueCards = await GetDueCards(deckId, userId);
            return dueCards.Count;
        }

        // Простой расчет качества на основе ease factor
        private int CalculateReviewQuality(Review review)
        {
            // Чем выше ease factor, тем лучше ответил
            if (review.EaseFactor >= 2.5) return 5; // Отлично
            if (review.EaseFactor >= 2.0) return 4; // Хорошо
            if (review.EaseFactor >= 1.5) return 3; // Средне
            return 2; // Плохо
        }

        private int CalculateTotalStudyTime(List<Review> reviews)
        {
            // Упрощенный расчет: считаем по 30 секунд на каждое повторение
            return reviews.Count * 1 / 2; // в минутах
        }

        private int CalculateStudyTimeForDate(List<Review> reviews, DateTime date)
        {
            var dateReviews = reviews.Where(r =>
                r.LastReviewedAt?.Date == date.Date).ToList();
            return dateReviews.Count * 1 / 2;
        }
    }
}
