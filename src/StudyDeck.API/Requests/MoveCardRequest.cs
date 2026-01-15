using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class MoveCardRequest
    {
        [Required]
        public Guid TargetDeckId { get; set; }
    }
}
