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
    public class CardsController : ControllerBase
    {
        private readonly ICardService _cardService;
        private readonly ILogger<CardsController> _logger;

        public CardsController(ICardService cardService, ILogger<CardsController> logger)
        {
            _cardService = cardService;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<ApiResponse<List<CardResponse>>>> GetCards(Guid deckId)
        {
            try
            {
                Guid userId = User.GetUserId();
                IEnumerable<Card> cards = await _cardService.GetCardsByDeckAsync(deckId, userId);
                List<CardResponse> responses = cards.Select(CardResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<CardResponse>>.Ok(responses));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting cards for deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<List<CardResponse>>.Fail("Internal server error"));
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<CardResponse>>> GetCard(Guid deckId, Guid id)
        {
            try
            {
                Guid userId = User.GetUserId();
                Card? card = await _cardService.GetCardByIdAsync(id, userId);

                if (card == null)
                {
                    return NotFound(ApiResponse<CardResponse>.Fail("Card not found"));
                }

                return Ok(ApiResponse<CardResponse>.Ok(CardResponse.FromEntity(card)));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting card {CardId}", id);
                return StatusCode(500, ApiResponse<CardResponse>.Fail("Internal server error"));
            }
        }

        [HttpPost]
        public async Task<ActionResult<ApiResponse<CardResponse>>> CreateCard(
            Guid deckId,
            [FromBody] CreateCardRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                Card card = await _cardService.CreateCardAsync(
                    deckId,
                    userId,
                    request.FrontText,
                    request.BackText,
                    request.Example,
                    request.MediaUrl
                );

                return CreatedAtAction(
                    nameof(GetCard),
                    new { deckId, id = card.Id },
                    ApiResponse<CardResponse>.Ok(CardResponse.FromEntity(card), "Card created successfully")
                );
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ApiResponse<CardResponse>.Fail(ex.Message));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating card in deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<CardResponse>.Fail("Internal server error"));
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<ApiResponse<CardResponse>>> UpdateCard(
            Guid deckId,
            Guid id,
            [FromBody] UpdateCardRequest request)
        {
            try
            {
                var userId = User.GetUserId();
                var card = await _cardService.UpdateCardAsync(
                    id,
                    userId,
                    request.FrontText,
                    request.BackText,
                    request.Example,
                    request.MediaUrl,
                    request.Difficulty
                );

                return Ok(ApiResponse<CardResponse>.Ok(CardResponse.FromEntity(card), "Card updated successfully"));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ApiResponse<CardResponse>.Fail(ex.Message));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ApiResponse<CardResponse>.Fail(ex.Message));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating card {CardId}", id);
                return StatusCode(500, ApiResponse<CardResponse>.Fail("Internal server error"));
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> DeleteCard(Guid deckId, Guid id)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _cardService.DeleteCardAsync(id, userId);

                return Ok(ApiResponse<object>.Ok(null, "Card deleted successfully"));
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
                _logger.LogError(ex, "Error deleting card {CardId}", id);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpPost("{id}/move")]
        public async Task<ActionResult<ApiResponse<object>>> MoveCard(
            Guid deckId,
            Guid id,
            [FromBody] MoveCardRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _cardService.MoveCardToDeckAsync(id, request.TargetDeckId, userId);

                return Ok(ApiResponse<object>.Ok(null, "Card moved successfully"));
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
                _logger.LogError(ex, "Error moving card {CardId}", id);
                return StatusCode(500, ApiResponse<object>.Fail("Internal server error"));
            }
        }

        [HttpGet("search")]
        public async Task<ActionResult<ApiResponse<List<CardResponse>>>> SearchCards(
            Guid deckId,
            [FromQuery] string query)
        {
            try
            {
                Guid userId = User.GetUserId();
                IEnumerable<Card> cards = await _cardService.SearchCardsInDeckAsync(deckId, query, userId);
                List<CardResponse> responses = cards.Select(CardResponse.FromEntity).ToList();

                return Ok(ApiResponse<List<CardResponse>>.Ok(responses));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error searching cards in deck {DeckId}", deckId);
                return StatusCode(500, ApiResponse<List<CardResponse>>.Fail("Internal server error"));
            }
        }

        [HttpPatch("{id}/difficulty")]
        public async Task<ActionResult<ApiResponse<CardResponse>>> ChangeDifficulty(
            Guid deckId,
            Guid id,
            [FromBody] ChangeDifficultyRequest request)
        {
            try
            {
                Guid userId = User.GetUserId();
                await _cardService.ChangeCardDifficultyAsync(id, request.Difficulty, userId);

                Card? card = await _cardService.GetCardByIdAsync(id, userId);
                if (card == null)
                {
                    return NotFound(ApiResponse<CardResponse>.Fail("Card not found"));
                }
                return Ok(ApiResponse<CardResponse>.Ok(CardResponse.FromEntity(card), "Difficulty updated"));
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ApiResponse<CardResponse>.Fail(ex.Message));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error changing difficulty for card {CardId}", id);
                return StatusCode(500, ApiResponse<CardResponse>.Fail("Internal server error"));
            }
        }
    }
}
