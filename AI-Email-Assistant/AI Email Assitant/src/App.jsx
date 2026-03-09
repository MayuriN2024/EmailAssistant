import { useState } from 'react'
import {
  Container,
  Typography,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel
} from '@mui/material'
import axios from 'axios'
import './App.css'

function App() {

  const [email, setEmail] = useState("")
  const [tone, setTone] = useState("")
  const [backend, setBackend] = useState("net")
  const [generatedEmail, setGeneratedEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async () => {
    setLoading(true)
    setError("")
    try {
      const url = backend === "net"
        ? "http://localhost:5242/api/email/generate"
        : "http://localhost:8080/api/email/generate";

      const response = await axios.post(url, {
        emailContent: email,
        tone: tone
      })
      setGeneratedEmail(typeof response.data === 'string' ? response.data : JSON.stringify(response.data))
    } catch (err) {
      setError("Failed to generate email. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>

      <Typography variant="h3" component="h1" gutterBottom>
        Email Reply Generator
      </Typography>

      <Box sx={{ mx: 3 }}>

        <TextField
          fullWidth
          multiline
          rows={6}
          variant="outlined"
          label="Paste original email here"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Box sx={{ mt: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Tone (optional)</InputLabel>

            <Select
              value={tone}
              label="Tone (optional)"
              onChange={(e) => setTone(e.target.value)}
            >
              <MenuItem value="">None</MenuItem>
              <MenuItem value="professional">Professional</MenuItem>
              <MenuItem value="friendly">Friendly</MenuItem>
              <MenuItem value="formal">Formal</MenuItem>
              <MenuItem value="casual">Casual</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading || !email}
            sx={{ mt: 3 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : "Generate Reply"}
          </Button>
        </Box>

        <Box sx={{ mt: 3, mx: 3 }}>
          <FormControl>
            <FormLabel>Backend Server</FormLabel>
            <RadioGroup
              row
              value={backend}
              onChange={(e) => setBackend(e.target.value)}
            >
              <FormControlLabel value="net" control={<Radio />} label=".NET (C#) - Port 5242" />
              <FormControlLabel value="sb" control={<Radio />} label="Spring Boot (Java) - Port 8080" />
            </RadioGroup>
          </FormControl>
        </Box>

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        {generatedEmail && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Generated Reply:
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={6}
              variant="outlined"
              value={generatedEmail}
              readOnly
              InputProps={{
                readOnly: true,
              }}
            />
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => navigator.clipboard.writeText(generatedEmail)}
            >
              Copy to Clipboard
            </Button>
          </Box>
        )}

      </Box>

    </Container>
  )
}

export default App
