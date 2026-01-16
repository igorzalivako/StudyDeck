using Moq;
using StudyDeck.Application.Interfaces;
using StudyDeck.Application.Services;
using StudyDeck.Domain.Entities;
using StudyDeck.Domain.Interfaces;

namespace StudyDeck.Application.Tests.Services
{
    [TestClass]
    public class StudyServiceTests
    {
        private readonly Mock<ICardRepository> _cardRepositoryMock;
        private readonly Mock<IDeckRepository> _deckRepositoryMock;
        private readonly Mock<IReviewRepository> _reviewRepositoryMock;
        private readonly Mock<ISpacedRepetitionAlgorithm> _spaceRepetitionAlgorithm;
        private readonly StudyService _studyService;

        private readonly Guid _testUserId = Guid.NewGuid();
        private readonly Guid _testDeckId = Guid.NewGuid();
        private readonly Guid _testCardId = Guid.NewGuid();
        private readonly Deck _testDeck;
        private readonly Card _testCard;

        public StudyServiceTests()
        {
            _cardRepositoryMock = new Mock<ICardRepository>();
            _deckRepositoryMock = new Mock<IDeckRepository>();
            _reviewRepositoryMock = new Mock<IReviewRepository>();
            _spaceRepetitionAlgorithm = new Mock<ISpacedRepetitionAlgorithm>();

            _studyService = new StudyService(
                _cardRepositoryMock.Object,
                _deckRepositoryMock.Object,
                _spaceRepetitionAlgorithm.Object,
                 _reviewRepositoryMock.Object
            );

            _testDeck = new Deck(_testUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };

            _testCard = new Card(_testDeckId, "Front", "Back")
            {
                Id = _testCardId
            };
        }

        [TestMethod]
        public async Task SubmitReview_QualityOutOfRange_ThrowsArgumentException()
        {
            // Arrange
            var quality = 6;

            // Act & Assert
            await Assert.ThrowsExceptionAsync<ArgumentOutOfRangeException>(() =>
                _studyService.SubmitReview(_testCardId, quality, _testUserId));
        }

        [TestMethod]
        public async Task SubmitReview_CardNotFound_ThrowsArgumentException()
        {
            // Arrange
            var quality = 3;

            _cardRepositoryMock.Setup(r => r.GetByIdWithReviewsAsync(_testCardId))
                .ReturnsAsync((Card?)null);

            // Act & Assert
            await Assert.ThrowsExceptionAsync<ArgumentException>(() =>
                _studyService.SubmitReview(_testCardId, quality, _testUserId));
        }

        [TestMethod]
        public async Task GetNextCardForReview_HasDueCards_ReturnsCard()
        {
            // Arrange
            var dueCard = _testCard;

            _deckRepositoryMock.Setup(r => r.GetByIdAsync(_testDeckId))
                .ReturnsAsync(_testDeck);

            _cardRepositoryMock.Setup(r => r.GetByDeckIdWithReviewsAsync(_testDeckId))
                .ReturnsAsync(new List<Card> { dueCard });

            // Act
            var result = await _studyService.GetNextCardForReview(_testDeckId, _testUserId);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(_testCardId, result.Id);
        }

        [TestMethod]
        public async Task GetNextCardForReview_NoCards_ReturnsNull()
        {
            // Arrange
            _deckRepositoryMock.Setup(r => r.GetByIdAsync(_testDeckId))
                .ReturnsAsync(_testDeck);

            _cardRepositoryMock.Setup(r => r.GetByDeckIdWithReviewsAsync(_testDeckId))
                .ReturnsAsync(new List<Card>());

            // Act
            var result = await _studyService.GetNextCardForReview(_testDeckId, _testUserId);

            // Assert
            Assert.IsNull(result);
        }

        [TestMethod]
        public async Task GetDueCards_ReturnsDueCards()
        {
            // Arrange
            var dueCards = new List<Card> { _testCard };

            _deckRepositoryMock.Setup(r => r.GetByIdAsync(_testDeckId))
                .ReturnsAsync(_testDeck);

            _cardRepositoryMock.Setup(r => r.GetByDeckIdWithReviewsAsync(_testDeckId))
                .ReturnsAsync(dueCards);

            // Act
            var result = await _studyService.GetDueCards(_testDeckId, _testUserId);

            // Assert
            Assert.AreEqual(1, result.Count);
            Assert.AreEqual(_testCardId, result.First().Id);
        }

        [TestMethod]
        public async Task GetNewCards_ReturnsNewCards()
        {
            // Arrange
            var newCards = new List<Card> { _testCard };

            _cardRepositoryMock.Setup(r => r.GetByDeckIdWithReviewsAsync(_testDeckId))
                .ReturnsAsync(newCards);

            _deckRepositoryMock.Setup(r => r.GetByIdAsync(_testDeckId))
                .ReturnsAsync(_testDeck);

            // Act
            var result = await _studyService.GetNewCards(_testDeckId, _testUserId);

            // Assert
            Assert.AreEqual(1, result.Count);
            Assert.AreEqual(_testCardId, result.First().Id);
        }
    }
}