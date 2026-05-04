const axios = require('axios');

const handleChat = async (req, res) => {
  try {
    const { messages } = req.body;
    
    // Format messages for OpenRouter (OpenAI-compatible format)
    const formattedMessages = [
      { 
        role: 'system', 
        content: 'You are the VitalPlasma AI Assistant, a premium AI built into a MERN stack plasma donation platform. You help users navigate the platform and answer questions. Keep your answers concise, helpful, and formatted beautifully. Facts: Donors must be 18+ and weigh 110+ lbs. Hospitals search for donors and send requests. Donors receive live notifications. Only Admin can manage users.' 
      },
      ...messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }))
    ];

    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-2.5-flash',
      messages: formattedMessages,
      max_tokens: 1000
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:5173', // Optional, for OpenRouter rankings
        'X-Title': 'VitalPlasma', // Optional, for OpenRouter rankings
        'Content-Type': 'application/json'
      }
    });

    const replyText = response.data.choices[0].message.content;
    res.json({ text: replyText });
  } catch (error) {
    console.error('Chat API Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to generate AI response.' });
  }
};

module.exports = { handleChat };
