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
    [Route("api/decks/{deckId}/[controller]")]
    [Authorize]
    public class StudyController : ControllerBase
    {
        private readonly IStudyService _studyService;
        private readonly ILogger<StudyController> _logger;

        public StudyController(IStudyService studyService, ILogger<StudyController> logger)
        {
            _studyService = studyService;
            _logger = logger;
        }

        [HttpPost("start")]
        public async Task<ActionResult<ApiResponse<object>>> StartSession(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _studyService.StartStudySession(deckId, userId);

                return Ok(ApiResponse<object>.Ok(null, "Study session started"));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error starting study session for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpGet("next-card")]
        public async Task<ActionResult<ApiResponse<CardResponse>>> GetNextCard(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                Card? card = await _studyService.GetNextCardForReview(deckId, userId);

                if (card == null)
                {
                    return Ok(ApiResponse<CardResponse>.Ok(null, "No cards to review"));
                }

                return Ok(ApiResponse<CardResponse>.Ok(CardResponse.FromEntity(card)));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting next card for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<CardResponse>.Fail("Internal server error"));
            }
        }

        [HttpPost("review")]
        public async Task<ActionResult<ApiResponse<object>>> SubmitReview(
            Guid deckId,
            [FromBody] SubmitReviewRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _studyService.SubmitReview(request.CardId, request.Quality, userId);

                return Ok(ApiResponse<object>.Ok(null, "Review submitted"));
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
                _logger.LogError(ex, "Error submitting review for card {CardId}", request.CardId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpGet("due-cards")]
        public async Task<ActionResult<ApiResponse<List<CardResponse>>>> GetDueCards(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                List<Card> cards = await _studyService.GetDueCards(deckId, userId);
                List<CardResponse> responses = cards.Select(CardResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<CardResponse>>.Ok(responses));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting due cards for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<List<CardResponse>>.Fail("Internal server error"));
            }
        }

        [HttpGet("new-cards")]
        public async Task<ActionResult<ApiResponse<List<CardResponse>>>> GetNewCards(
            Guid deckId,
            [FromQuery] int limit = 10)
        {
            try
            {
                Guid userId = User.GetUserId();
                List<Card> cards = await _studyService.GetNewCards(deckId, userId, limit);
                List<CardResponse> responses = cards.Select(CardResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<CardResponse>>.Ok(responses));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting new cards for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<List<CardResponse>>.Fail("Internal server error"));
            }
        }

        [HttpGet("cards/{cardId}/review")]
        public async Task<ActionResult<ApiResponse<ReviewResponse>>> GetCardReview(Guid deckId, Guid cardId)
        {
            try
            {
                Guid userId = User.GetUserId();
                Review? review = await _studyService.GetCardReview(cardId, userId);

                if (review == null)
                {
                    return NotFound(ApiResponse<ReviewResponse>.Fail("Review not found"));
                }

                return Ok(ApiResponse<ReviewResponse>.Ok(ReviewResponse.FromEntity(review)));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting review for card {CardId}", cardId);
                return StatusCode(500, ApiResponse<ReviewResponse>.Fail("Internal server error"));
            }
        }

        [HttpPost("reset")]
        public async Task<ActionResult<ApiResponse<object>>> ResetProgress(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _studyService.ResetDeckProgress(deckId, userId);

                return Ok(ApiResponse<object>.Ok(null, "Progress reset successfully"));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error resetting progress for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }
    }
}