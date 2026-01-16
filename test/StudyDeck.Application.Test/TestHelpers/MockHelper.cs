using Microsoft.Testing.Platform.Logging;
using Moq;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Test.TestHelpers
{
    public static class MockHelper
    {
        public static Mock<ILogger<T>> CreateLoggerMock<T>() where T : class
        {
            return new Mock<ILogger<T>>();
        }

        public static Mock<IUserRepository> CreateUserRepositoryMock(User? user = null)
        {
            var mock = new Mock<IUserRepository>();
            if (user != null)
            {
                mock.Setup(r => r.GetByPredicate(u => u.Id == It.Is<Guid>(id => id == user.Id)))
                    .ReturnsAsync(user);
            }
            return mock;
        }

        public static Mock<IDeckRepository> CreateDeckRepositoryMock(Deck? deck = null)
        {
            var mock = new Mock<IDeckRepository>();
            if (deck != null)
            {
                mock.Setup(r => r.GetByIdAsync(It.Is<Guid>(id => id == deck.Id)))
                    .ReturnsAsync(deck);
            }
            return mock;
        }

        public static Mock<ICardRepository> CreateCardRepositoryMock(Card? card = null)
        {
            var mock = new Mock<ICardRepository>();
            if (card != null)
            {
                mock.Setup(r => r.GetByIdAsync(It.Is<Guid>(id => id == card.Id), default))
                    .ReturnsAsync(card);
            }
            return mock;
        }
    }
}
