using StudyDeck.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class ShareDeckRequest
    {
        [Required]
        public Guid TargetUserId { get; set; }

        [Required]
        public DeckPermission Permission { get; set; }
    }
}
