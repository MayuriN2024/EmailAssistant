using System.Text.Json;
using System.Text;
using EmailWriterNet.Models;

namespace EmailWriterNet.Services
{
    public class EmailGeneratorService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public EmailGeneratorService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task<string> GenerateEmailAsync(EmailRequest emailRequest)
        {
            var apiKey = _configuration["Gemini:ApiKey"];
            var apiUrl = _configuration["Gemini:ApiUrl"];
            
            if (string.IsNullOrEmpty(apiKey) || string.IsNullOrEmpty(apiUrl))
            {
                throw new Exception("Gemini API configuration is missing.");
            }

            var prompt = BuildPrompt(emailRequest);

            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = prompt }
                        }
                    }
                }
            };

            var jsonBody = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");

            var urlWithKey = $"{apiUrl.TrimEnd('/')}/v1beta/models/gemini-2.5-flash:generateContent?key={apiKey}";
            
            var response = await _httpClient.PostAsync(urlWithKey, content);
            response.EnsureSuccessStatusCode();

            var responseBody = await response.Content.ReadAsStringAsync();
            return ExtractResponseContent(responseBody);
        }

        private string ExtractResponseContent(string response)
        {
            try
            {
                using var jsonDoc = JsonDocument.Parse(response);
                var root = jsonDoc.RootElement;
                
                return root.GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString() ?? string.Empty;
            }
            catch (Exception ex)
            {
                throw new Exception("Failed to parse Gemini response: " + ex.Message, ex);
            }
        }

        private string BuildPrompt(EmailRequest emailRequest)
        {
            var prompt = new StringBuilder();
            prompt.Append("Generate a professional email reply for the following email. ");

            if (!string.IsNullOrEmpty(emailRequest.Tone))
            {
                prompt.Append($"Use a {emailRequest.Tone} tone. ");
            }

            prompt.Append($"Original email: {emailRequest.EmailContent}");

            return prompt.ToString();
        }
    }
}
