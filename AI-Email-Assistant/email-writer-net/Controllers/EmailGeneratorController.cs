using Microsoft.AspNetCore.Mvc;
using EmailWriterNet.Models;
using EmailWriterNet.Services;

namespace EmailWriterNet.Controllers
{
    [ApiController]
    [Route("api/email")]
    public class EmailGeneratorController : ControllerBase
    {
        private readonly EmailGeneratorService _emailGeneratorService;

        public EmailGeneratorController(EmailGeneratorService emailGeneratorService)
        {
            _emailGeneratorService = emailGeneratorService;
        }

        [HttpPost("generate")]
        public async Task<IActionResult> GenerateEmail([FromBody] EmailRequest emailRequest)
        {
            try
            {
                var response = await _emailGeneratorService.GenerateEmailAsync(emailRequest);
                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}
