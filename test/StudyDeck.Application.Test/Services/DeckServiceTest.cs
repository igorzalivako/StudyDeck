using Moq;
using StudyDeck.Application.Services;
using StudyDeck.Domain.Entities;
using Microsoft.Testing.Platform.Logging;
using StudyDeck.Application.Interfaces;

namespace StudyDeck.Application.Tests.Services
{
    [TestClass]
    public class DeckServiceTests
    {
        private readonly Mock<IDeckRepository> _deckRepositoryMock;
        private readonly Mock<IUserRepository> _userRepositoryMock;
        private readonly Mock<IPermissionCheckService> _permissionCheckServiceMock;
        private readonly Mock<ILogger<DeckService>> _loggerMock;
        private readonly DeckService _deckService;

        private readonly Guid _testUserId = Guid.NewGuid();
        private readonly Guid _testDeckId = Guid.NewGuid();
        private readonly User _testUser;

        public DeckServiceTests()
        {
            _deckRepositoryMock = new Mock<IDeckRepository>();
            _userRepositoryMock = new Mock<IUserRepository>();
            _permissionCheckServiceMock = new Mock<IPermissionCheckService>();
            _loggerMock = new Mock<ILogger<DeckService>>();

            _deckService = new DeckService(
                _deckRepositoryMock.Object,
                _userRepositoryMock.Object,
                _permissionCheckServiceMock.Object
            );

            _testUser = new User(_testUserId, "test@email.com", "Test User", new List<User.Role> { User.Role.User });
        }

        [TestMethod]
        public async Task CreateDeckAsync_ValidData_ReturnsCreatedDeck()
        {
            // Arrange
            var title = "Test Deck";
            var description = "Test Description";
            var isPublic = false;

            _userRepositoryMock.Setup(r => r.GetByIdWithDecksAsync(_testUserId))
                .ReturnsAsync(_testUser);

            _deckRepositoryMock.Setup(r => r.AddAsync(It.IsAny<Deck>(), default))
                .Callback<Deck, CancellationToken>((deck, ct) => deck.Id = _testDeckId);

            // Act
            var result = await _deckService.CreateDeckAsync(title, description, isPublic, _testUserId);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(result.Id, _testDeckId);
            Assert.AreEqual(result.Title, title);
            Assert.AreEqual(result.Description, description);
            Assert.AreEqual(result.IsPublic, isPublic);
            Assert.AreEqual(result.OwnerId, _testUserId);

            _deckRepositoryMock.Verify(r => r.AddAsync(It.IsAny<Deck>(), default), Times.Once);
        }
        
        [TestMethod]
        [ExpectedException(typeof(ArgumentException))]
        public async Task CreateDeckAsync_EmptyTitle_ThrowsArgumentException()
        {
            // Arrange
            var title = "";
            var description = "Test Description";
            var isPublic = false;

            // Act
            await _deckService.CreateDeckAsync(title, description, isPublic, _testUserId);
        }

        [TestMethod]
        [ExpectedException(typeof(ArgumentException))]
        public async Task CreateDeckAsync_UserNotFound_ThrowsArgumentException()
        {
            // Arrange
            var title = "Test Deck";
            var description = "Test Description";
            var isPublic = false;

            _userRepositoryMock.Setup(r => r.GetByIdWithDecksAsync(_testUserId))
                .ReturnsAsync((User?)null);

            // Act
            await _deckService.CreateDeckAsync(title, description, isPublic, _testUserId);
        }

        [TestMethod]
        public async Task GetDeckByIdAsync_ExistingDeck_ReturnsDeck()
        {
            // Arrange
            var deck = new Deck(_testUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };

            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId))
                .ReturnsAsync(deck);

            // Act
            var result = await _deckService.GetDeckByIdAsync(_testDeckId, _testUserId);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreSame(result, deck);
        }

        [TestMethod]
        public async Task GetDeckByIdAsync_DeckNotExists_ReturnsNull()
        {
            // Arrange
            _deckRepositoryMock.Setup(r => r.GetByIdAsync(_testDeckId)).ReturnsAsync((Deck?)null);

            // Act
            var result = await _deckService.GetDeckByIdAsync(_testDeckId, _testUserId);

            // Assert
            Assert.IsNull(result);
        }

        [ExpectedException(typeof(UnauthorizedAccessException))]
        [TestMethod]
        public async Task GetDeckByIdAsync_PrivateDeckNotOwned_ThrowsUnauthorizedAccessException()
        {
            // Arrange
            var otherUserId = Guid.NewGuid();
            var deck = new Deck(otherUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };

            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId))
                .ReturnsAsync(deck);

            // Act
            await _deckService.GetDeckByIdAsync(_testDeckId, _testUserId);
        }

        [TestMethod]
        public async Task UpdateDeckAsync_ValidUpdate_ReturnsUpdatedDeck()
        {
            // Arrange
            var deck = new Deck(_testUserId, "Old Title", "Old Description", false)
            {
                Id = _testDeckId
            };

            var newTitle = "New Title";
            var newDescription = "New Description";
            var newIsPublic = true;

            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId)).ReturnsAsync(deck);

            // Act
            var result = await _deckService.UpdateDeckAsync(_testDeckId, newTitle, newDescription, newIsPublic, _testUserId);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(result.Title, newTitle);
            Assert.AreEqual(result.Description, newDescription);
            Assert.AreEqual(result.IsPublic, newIsPublic);
        }

        [TestMethod]
        public async Task DeleteDeckAsync_ValidDeck_DeletesSuccessfully()
        {
            // Arrange
            var deck = new Deck(_testUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };

            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId))
                .ReturnsAsync(deck);

            _deckRepositoryMock.Setup(r => r.RemoveAsync(deck))
                .Verifiable();

            // Act
            await _deckService.DeleteDeckAsync(_testDeckId, _testUserId);

            // Assert
            _deckRepositoryMock.Verify(r => r.RemoveAsync(deck), Times.Once);
        }

        [TestMethod]
        public async Task IsDeckOwnerAsync_UserIsOwner_ReturnsTrue()
        {
            // Arrange
            var deck = new Deck(_testUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };

            _deckRepositoryMock.Setup(r => r.GetByIdWithCardsAsync(_testDeckId))
                .ReturnsAsync(deck);

            // Act
            bool result = await _deckService.IsDeckOwnerAsync(_testDeckId, _testUserId);

            // Assert
            Assert.AreEqual(result, true);
        }

        [TestMethod]
        public async Task IsDeckOwnerAsync_UserIsNotOwner_ReturnsFalse()
        {
            // Arrange
            var otherUserId = Guid.NewGuid();
            var deck = new Deck(otherUserId, "Test Deck", "Description", false)
            {
                Id = _testDeckId
            };

            _deckRepositoryMock.Setup(r => r.GetByIdAsync(_testDeckId))
                .ReturnsAsync(deck);

            // Act
            var result = await _deckService.IsDeckOwnerAsync(_testDeckId, _testUserId);

            // Assert
            Assert.AreEqual(result, false);
        }

        [TestMethod]
        public async Task GetPublicDecksAsync_ReturnsOnlyPublicDecks()
        {
            // Arrange
            var publicDeck = new Deck(Guid.NewGuid(), "Public Deck", "Public", true);
            var privateDeck = new Deck(Guid.NewGuid(), "Private Deck", "Private", false);
            var decks = new List<Deck> { publicDeck, privateDeck };

            _deckRepositoryMock.Setup(r => r.GetPublicDecksAsync(It.IsAny<int>(), It.IsAny<int>()))
                .ReturnsAsync(decks.Where(d => d.IsPublic).ToList());

            // Act
            var result = await _deckService.GetPublicDecksAsync(1, 20);

            // Assert
            Assert.AreEqual(result.Count, 1);
            Assert.AreEqual(result.First().IsPublic, true);
        }
    }
}