// server.js - Simple Express server to handle Anthropic API calls
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Serve static files (your HTML file)
app.use(express.static('.'));

// API endpoint to proxy Anthropic calls
app.post('/api/analyze', async (req, res) => {
    try {
        const { apiKey, message, model = 'claude-sonnet-4-5-20250929', maxTokens = 1500 } = req.body;
        
        if (!apiKey || !message) {
            return res.status(400).json({ error: 'Missing required fields: apiKey and message' });
        }

        console.log('📡 Making API request to Anthropic...');
        console.log('📝 Message length:', message.length, 'characters');

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: model,
                max_tokens: maxTokens,
                messages: [
                    {
                        role: 'user',
                        content: message
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ API Error:', response.status, errorText);
            return res.status(response.status).json({ 
                error: `API Error: ${response.status} - ${response.statusText}`,
                details: errorText
            });
        }

        const data = await response.json();
        console.log('✅ API request successful');
        console.log('📄 Response length:', data.content[0].text.length, 'characters');
        
        res.json(data);

    } catch (error) {
        console.error('💥 Server error:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Serve the main HTML file at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'security-analysis-tool.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('🔥 Unhandled error:', err);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Handle 404s
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(port, () => {
    console.log('\n🚀================================🚀');
    console.log('🛡️  Security Analysis Server Started');
    console.log('🚀================================🚀');
    console.log(`📡 Server running at: http://localhost:${port}`);
    console.log(`📁 Serving files from: ${__dirname}`);
    console.log(`🔗 Open your browser to: http://localhost:${port}`);
    console.log('🔑 Make sure to add your Anthropic API key in the web interface');
    console.log('⚡ Ready to analyze security incidents!');
    console.log('🚀================================🚀\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Server terminated');
    process.exit(0);
});