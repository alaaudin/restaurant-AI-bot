import express from 'express';
import { generateAIResponse } from '../services/aiService.js';

const router = express.Router();

// 1. Meta Webhook Verification (Yeh sirf ek baar verification ke liye chalta hai)
router.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    // .env mein jo WHATSAPP_VERIFY_TOKEN rakha hai, yeh usse match karega
    if (mode && token) {
        if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
            console.log('✅ WhatsApp Webhook Verified Successfully!');
            return res.status(200).send(challenge);
        } else {
            return res.sendStatus(403);
        }
    }
});

// 2. Message Receive Endpoint (Jab bhi koi WhatsApp par text karega, data yahan aayega)
router.post('/webhook', async (req, res) => {
    // Abhi hum sirf request receive kar ke 200 OK bhejenge taake Meta ka server khush rahe
    console.log('📩 WhatsApp se naya data aaya hai:', JSON.stringify(req.body, null, 2));
    res.sendStatus(200); 
});

export default router;