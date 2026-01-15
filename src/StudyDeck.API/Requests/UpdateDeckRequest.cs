using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class UpdateDeckRequest
    {
        [Required, MaxLength(100)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        public bool IsPublic { get; set; }
    }
}
