import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { generateAIResponse } from './src/services/aiService.js';
import whatsappRoutes from './src/routes/whatsapp.js'; // Naya route import kiya

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Yeh hamari frontend files ko live karega

// Main Checking Route
app.get('/', (req, res) => {
    res.send('Server is running smoothly! 🚀');
});

// AI Testing Endpoint with Memory (Jo humne pehle check kiya)
app.post('/api/chat', async (req, res) => {
    const { sessionId, message } = req.body;
    if (!sessionId || !message) return res.status(400).json({ error: "Data missing!" });
    const aiReply = await generateAIResponse(sessionId, message);
    res.json({ reply: aiReply });
});

// WhatsApp Webhook Routes Link
app.use('/whatsapp', whatsappRoutes); // Ab hamara rasta ban gaya localhost:5000/whatsapp/webhook

app.listen(PORT, () => {
    console.log(`🔥 Server running on port ${PORT}... Webhook Route Active!`);
});