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
    public class DecksController : ControllerBase
    {
        private readonly IDeckService _deckService;
        private readonly ILogger<DecksController> _logger;

        public DecksController(IDeckService deckService, ILogger<DecksController> logger)
        {
            _deckService = deckService;
            _logger = logger;
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<DeckResponse>>> GetDeck(Guid id)
        {
            try
            {
                Guid userId = User.GetUserId();
                Deck? deck = await _deckService.GetDeckByIdAsync(id, userId);

                if (deck == null)
                {
                    return NotFound(ApiResponse<DeckResponse>.Fail("Deck not found"));
                }

                return Ok(ApiResponse<DeckResponse>.Ok(DeckResponse.FromEntity(deck)));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error getting deck {id}");
                return StatusCode(500, ApiResponse<DeckResponse>.Fail("Internal server error"));
            }
        }

        [HttpGet("my")]
        public async Task<ActionResult<ApiResponse<List<DeckResponse>>>> GetMyDecks(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            try
            {
                Guid userId = User.GetUserId();
                List<Deck> decks = await _deckService.GetUserDecksAsync(userId, page, pageSize);
                List<DeckResponse> responses = decks.Select(DeckResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<DeckResponse>>.Ok(responses));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting user decks");
                return StatusCode(500, ApiResponse<List<DeckResponse>>.Fail("Internal server error"));
            }
        }

        [HttpGet("public")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponse<List<DeckResponse>>>> GetPublicDecks(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            try
            {
                List<Deck> decks = await _deckService.GetPublicDecksAsync(page, pageSize);
                List<DeckResponse> responses = decks.Select(DeckResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<DeckResponse>>.Ok(responses));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting public decks");
                return StatusCode(500, ApiResponse<List<DeckResponse>>.Fail("Internal server error"));
            }
        }

        [HttpPost]
        public async Task<ActionResult<ApiResponse<DeckResponse>>> CreateDeck([FromBody] CreateDeckRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                Deck deck = await _deckService.CreateDeckAsync(
                    request.Title,
                    request.Description,
                    request.IsPublic,
                    userId
                );

                return CreatedAtAction(
                    nameof(GetDeck),
                    new { id = deck.Id },
                    ApiResponse<DeckResponse>.Ok(DeckResponse.FromEntity(deck), "Deck created successfully")
                );
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ApiResponse<DeckResponse>.Fail(ex.Message));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating deck");
                return StatusCode(500, ApiResponse<DeckResponse>.Fail("Internal server error"));
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<ApiResponse<DeckResponse>>> UpdateDeck(
            Guid id,
            [FromBody] UpdateDeckRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                Deck deck = await _deckService.UpdateDeckAsync(
                    id,
                    request.Title,
                    request.Description,
                    request.IsPublic,
                    userId
                );

                return Ok(ApiResponse<DeckResponse>.Ok(DeckResponse.FromEntity(deck), "Deck updated successfully"));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ApiResponse<DeckResponse>.Fail(ex.Message));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ApiResponse<DeckResponse>.Fail(ex.Message));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating deck {DeckId}", id);
                return StatusCode(500, ApiResponse<DeckResponse>.Fail("Internal server error"));
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> DeleteDeck(Guid id)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _deckService.DeleteDeckAsync(id, userId);

                return Ok(ApiResponse<object>.Ok(null, "Deck deleted successfully"));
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
                _logger.LogError(ex, "Error deleting deck {DeckId}", id);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpGet("{id}/card-count")]
        public async Task<ActionResult<ApiResponse<int>>> GetCardCount(Guid id)
        {
            try
            {
                Guid userId = User.GetUserId();

                if (!await _deckService.IsDeckOwnerAsync(id, userId))
                {
                    return Forbid();
                }

                var count = await _deckService.GetDeckCardCountAsync(id);
                return Ok(ApiResponse<int>.Ok(count));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting card count for deck {DeckId}", id);
                return StatusCode(500, ApiResponse<int>.Fail("Internal server error"));
            }
        }
    }
}
