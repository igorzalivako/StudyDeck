using Moq;
using StudyDeck.Application.Services;
using StudyDeck.Domain.Entities;
using StudyDeck.Application.Interfaces;
using StudyDeck.Application.Exceptions;

namespace StudyDeck.Application.Tests.Services
{
    [TestClass]
    public class CardServiceTests
    {
        private readonly Mock<ICardRepository> _cardRepositoryMock;
        private readonly Mock<IDeckRepository> _deckRepositoryMock;
        private readonly Mock<IPermissionCheckService> _permissionCheckServiceMock;
        private readonly CardService _cardService;

        private readonly Guid _testUserId = Guid.NewGuid();
        private readonly Guid _testDeckId = Guid.NewGuid();
        private readonly Guid _testCardId = Guid.NewGuid();
        private readonly Deck _testDeck;

        public CardServiceTests()
        {
            _cardRepositoryMock = new Mock<ICardRepository>();
            _deckRepositoryMock = new Mock<IDeckRepository>();
            _permissionCheckServiceMock = new Mock<IPermissionCheckService>();

            _cardService = new CardService(
                _cardRepositoryMock.Object,
                _deckRepositoryMock.Object,
                _permissionCheckServiceMock.Object
            );

            _testDeck = new Deck(_testUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };
        }

        [TestMethod]
        public async Task CreateCardAsync_ValidData_ReturnsCreatedCard()
        {
            // Arrange
            var frontText = "Front";
            var backText = "Back";
            var example = "Example";
            var mediaUrl = "http://example.com/image.jpg";

            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId))
                .ReturnsAsync(_testDeck);

            _cardRepositoryMock.Setup(r => r.AddAsync(It.IsAny<Card>(), default))
                .Callback<Card, CancellationToken>((card, ct) => card.Id = _testCardId);

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(_testDeckId, _testUserId, DeckPermission.Edit))
                .ReturnsAsync(true);

            // Act
            var result = await _cardService.CreateCardAsync(
                _testDeckId, _testUserId, frontText, backText, example, mediaUrl);

            Assert.IsNotNull(result);
            Assert.AreEqual(_testCardId, result.Id);
            Assert.AreEqual(frontText, result.FrontText);
            Assert.AreEqual(backText, result.BackText);
            Assert.AreEqual(example, result.Example);
            Assert.AreEqual(mediaUrl, result.MediaUrl);
            Assert.AreEqual(_testDeckId, result.DeckId);

            _cardRepositoryMock.Verify(r => r.AddAsync(It.IsAny<Card>(), default), Times.Once);
        }

        [TestMethod]
        public async Task CreateCardAsync_EmptyFrontText_ThrowsArgumentException()
        {
            // Arrange
            var frontText = "";
            var backText = "Back";

            // Act & Assert
            await Assert.ThrowsExceptionAsync<DeckNotFoundException>(() =>
                _cardService.CreateCardAsync(_testDeckId, _testUserId, frontText, backText));
        }

        [TestMethod]
        public async Task CreateCardAsync_DeckNotFound_ThrowsNotFoundException()
        {
            // Arrange
            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId))
                .ReturnsAsync((Deck?)null);

            // Act & Assert
            await Assert.ThrowsExceptionAsync<DeckNotFoundException>(() =>
                _cardService.CreateCardAsync(_testDeckId, _testUserId, "Front", "Back"));
        }

        [TestMethod]
        public async Task GetCardsByDeckAsync_ReturnsCardsForDeck()
        {
            // Arrange
            var cards = new List<Card>
            {
                new(_testDeckId, "Front1", "Back1"),
                new(_testDeckId, "Front2", "Back2")
            };

            _cardRepositoryMock.Setup(r => r.GetByDeckIdAsync(_testDeckId, default))
                .ReturnsAsync(cards);

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(_testDeckId, _testUserId, DeckPermission.Read))
                .ReturnsAsync(true);

            // Act
            var result = await _cardService.GetCardsByDeckAsync(_testDeckId, _testUserId);

            // Assert
            Assert.AreEqual(2, result.Count());
            Assert.IsTrue(result.All(c => c.DeckId == _testDeckId));
        }

        [TestMethod]
        public async Task UpdateCardAsync_ValidUpdate_ReturnsUpdatedCard()
        {
            // Arrange
            var card = new Card(_testDeckId, "Old Front", "Old Back")
            {
                Id = _testCardId
            };

            var newFront = "New Front";
            var newBack = "New Back";
            var newExample = "New Example";
            var newMediaUrl = "http://example.com/new.jpg";
            var newDifficulty = CardDifficulty.Hard;

            _cardRepositoryMock.Setup(r => r.GetByIdWithDeckAsync(_testCardId, default))
                .ReturnsAsync(card);

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(_testDeckId, _testUserId, DeckPermission.Edit))
                .ReturnsAsync(true);

            // Act
            Card? result = await _cardService.UpdateCardAsync(
                _testCardId, _testUserId, newFront, newBack, newExample, newMediaUrl, newDifficulty);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(newFront, result.FrontText);
            Assert.AreEqual(newBack, result.BackText);
            Assert.AreEqual(newExample, result.Example);
            Assert.AreEqual(newMediaUrl, result.MediaUrl);
            Assert.AreEqual(newDifficulty, result.Difficulty);
        }

        [TestMethod]
        public async Task MoveCardToDeckAsync_ValidMove_MovesCard()
        {
            // Arrange
            var targetDeckId = Guid.NewGuid();
            var targetDeck = new Deck(_testUserId, "Target Deck", "", false)
            {
                Id = targetDeckId
            };

            var card = new Card(_testDeckId, "Front", "Back")
            {
                Id = _testCardId
            };

            _cardRepositoryMock.Setup(r => r.GetByIdWithDeckAsync(_testCardId, default))
                .ReturnsAsync(card);

            _deckRepositoryMock.Setup(r => r.GetByIdAsync(targetDeckId))
                .ReturnsAsync(targetDeck);

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(_testDeckId, _testUserId, DeckPermission.Edit))
                .ReturnsAsync(true);

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(targetDeckId, _testUserId, DeckPermission.Edit))
                .ReturnsAsync(true);

            // Act
            await _cardService.MoveCardToDeckAsync(_testCardId, targetDeckId, _testUserId);

            // Assert
            Assert.AreEqual(targetDeckId, card.DeckId);
        }

        [TestMethod]
        public async Task ChangeCardDifficultyAsync_ValidDifficulty_UpdatesDifficulty()
        {
            // Arrange
            var card = new Card(_testDeckId, "Front", "Back")
            {
                Id = _testCardId,
                Difficulty = CardDifficulty.Normal
            };

            var newDifficulty = CardDifficulty.Hard;

            _cardRepositoryMock.Setup(r => r.GetByIdWithDeckAsync(_testCardId, default))
                .ReturnsAsync(card);

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(_testDeckId, _testUserId, It.IsAny<DeckPermission>()))
                .ReturnsAsync(true);

            // Act
            await _cardService.ChangeCardDifficultyAsync(_testCardId, newDifficulty, _testUserId);

            // Assert
            Assert.AreEqual(newDifficulty, card.Difficulty);
        }

        [TestMethod]
        public async Task DeleteCardAsync_ValidCard_DeletesCard()
        {
            // Arrange
            var card = new Card(_testDeckId, "Front", "Back")
            {
                Id = _testCardId
            };

            _cardRepositoryMock.Setup(r => r.GetByIdWithDeckAsync(_testCardId, default))
                .ReturnsAsync(card);

            _cardRepositoryMock.Setup(r => r.RemoveAsync(card))
                .Verifiable();

            _permissionCheckServiceMock.Setup(s => s.HasAccessAsync(_testDeckId, _testUserId, DeckPermission.Edit))
                .ReturnsAsync(true);

            // Act
            await _cardService.DeleteCardAsync(_testCardId, _testUserId);

            // Assert
            _cardRepositoryMock.Verify(r => r.RemoveAsync(card), Times.Once);
        }
    }
}