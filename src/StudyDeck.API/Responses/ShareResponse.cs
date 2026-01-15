using StudyDeck.Domain.Entities;

namespace StudyDeck.API.Responses
{
    public class ShareResponse
    {
        public Guid Id { get; set; }
        public Guid SharedWithUserId { get; set; }
        public DeckPermission Permission { get; set; }

        public static ShareResponse FromEntity(DeckShare share)
        {
            return new ShareResponse
            {
                Id = share.Id,
                SharedWithUserId = share.SharedWithUserId,
                Permission = share.Permission
            };
        }
    }
}
