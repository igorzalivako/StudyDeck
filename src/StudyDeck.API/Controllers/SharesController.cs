using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyDeck.API.Extensions;
using StudyDeck.API.Requests;
using StudyDeck.API.Responses;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SharesController : ControllerBase
    {
        private readonly IShareService _shareService;
        private readonly ILogger<SharesController> _logger;
        private readonly IDeckService _deckService;

        public SharesController(IShareService shareService, ILogger<SharesController> logger, IDeckService deckService)
        {
            _shareService = shareService;
            _logger = logger;
            _deckService = deckService;
        }

        [HttpPost("decks/{deckId}/users")]
        public async Task<ActionResult<ApiResponse<object>>> ShareWithUser(
            Guid deckId,
            [FromBody] ShareDeckRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _shareService.ShareDeckWithUserAsync(
                    deckId,
                    request.TargetUserId,
                    request.Permission,
                    userId
                );

                return Ok(ApiResponse<object>.Ok(null, "Deck shared successfully"));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ApiResponse<object>.Fail(ex.Message));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error sharing deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpPut("decks/{deckId}/users/{targetUserId}")]
        public async Task<ActionResult<ApiResponse<object>>> UpdatePermission(
            Guid deckId,
            Guid targetUserId,
            [FromBody] UpdatePermissionRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _shareService.UpdateSharePermissionAsync(
                    deckId,
                    targetUserId,
                    request.NewPermission,
                    userId
                );

                return Ok(ApiResponse<object>.Ok(null, "Permission updated"));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ApiResponse<object>.Fail(ex.Message));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ApiResponse<object>.Fail(ex.Message));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating permission for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpDelete("decks/{deckId}/users/{targetUserId}")]
        public async Task<ActionResult<ApiResponse<object>>> RemoveShare(Guid deckId, Guid targetUserId)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _shareService.RemoveShareAsync(deckId, targetUserId, userId);

                return Ok(ApiResponse<object>.Ok(null, "Share removed"));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ApiResponse<object>.Fail(ex.Message));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error removing share for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpPost("decks/{deckId}/make-public")]
        public async Task<ActionResult<ApiResponse<object>>> MakePublic(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _shareService.MakeDeckPublicAsync(deckId, userId);

                return Ok(ApiResponse<object>.Ok(null, "Deck is now public"));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error making deck {DeckId} public", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpPost("decks/{deckId}/make-private")]
        public async Task<ActionResult<ApiResponse<object>>> MakePrivate(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _shareService.MakeDeckPrivateAsync(deckId, userId);

                return Ok(ApiResponse<object>.Ok(null, "Deck is now private"));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error making deck {DeckId} private", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpGet("decks/{deckId}/shared-with")]
        public async Task<ActionResult<ApiResponse<List<ShareResponse>>>> GetShares(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                IEnumerable<DeckShare> shares = await _shareService.GetDeckSharesAsync(deckId, userId);
                List<ShareResponse> responses = shares.Select(ShareResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<ShareResponse>>.Ok(responses));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting shares for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<List<ShareResponse>>.Fail("Internal server error"));
            }
        }

        [HttpGet("decks/{deckId}/check-access")]
        public async Task<ActionResult<ApiResponse<AccessCheckResponse>>> CheckAccess(Guid deckId)
        {
            try
            {
                Guid  userId = User.GetUserId();
                bool canAccess = await _shareService.CanUserAccessDeckAsync(deckId, userId);
                bool canEdit = await _shareService.CanUserEditDeckAsync(deckId, userId);

                var response = new AccessCheckResponse
                {
                    CanAccess = canAccess,
                    CanEdit = canEdit
                };

                return Ok(ApiResponse<AccessCheckResponse>.Ok(response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error checking access for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<AccessCheckResponse>.Fail("Internal server error"));
            }
        }

        [HttpGet("me")]
        public async Task<ActionResult<ApiResponse<List<DeckResponse>>>> GetSharedWithMe()
        {
            try
            {
                Guid userId = User.GetUserId();
                IEnumerable<DeckShare> shares = await _shareService.GetSharedWithMeAsync(userId);

                var deckResponses = new List<DeckResponse>();
                foreach (var share in shares)
                {
                    var deck = await _deckService.GetDeckByIdAsync(share.DeckId, userId);
                    if (deck != null)
                    {
                        var response = DeckResponse.FromEntity(deck);
                        deckResponses.Add(response);
                    }
                }

                return Ok(ApiResponse<List<DeckResponse>>.Ok(deckResponses));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting shared decks for user");
                return StatusCode(500, ApiResponse<List<DeckResponse>>.Fail("Internal server error"));
            }
        }
    }
}