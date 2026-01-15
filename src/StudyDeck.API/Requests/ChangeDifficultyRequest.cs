using StudyDeck.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class ChangeDifficultyRequest
    {
        [Required]
        public CardDifficulty Difficulty { get; set; }
    }
}
