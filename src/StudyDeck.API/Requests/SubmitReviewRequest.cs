using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class SubmitReviewRequest
    {
        [Required]
        public Guid CardId { get; set; }

        [Range(0, 5)]
        public int Quality { get; set; }
    }
}
