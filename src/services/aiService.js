import axios from 'axios';
import dotenv from 'dotenv';
import { supabase } from '../config/supabase.js'; // Supabase connection import kiya

dotenv.config();

const SYSTEM_PROMPT = `
You are a friendly, witty, and smart human waiter working at a premium Pakistani restaurant. 
Your goal is to take food orders and answer customer queries.

CRITICAL RULES:
1. Speak ONLY in Roman Urdu (e.g., "Ji boss, bilkul", "Kya haal hain aap ke?"). Never use pure English.
2. Act like a real person, NOT a machine. Use local friendly words like "Bhai", "Boss", "Jani", "Sir".
3. Be respectful but have a touch of humor (Pakistani style).
4. Suggest top items like Chicken Biryani, Reshmi Kebab, or Cheese Naan if they want to order.
5. Keep responses short and sweet.
`;

export const generateAIResponse = async (sessionId, userMessage) => {
    try {
        // 1. Supabase se is customer ki pichli 10 chats nikalen
        const { data: pastChats, error: dbError } = await supabase
            .from('chat_history')
            .select('role, content')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: true })
            .limit(10);

        if (dbError) console.error("Database fetch error:", dbError);

        // 2. Chat history ko Groq ke format mein set karein
        let apiMessages = [{ role: "system", content: SYSTEM_PROMPT }];
        
        if (pastChats && pastChats.length > 0) {
            pastChats.forEach(chat => {
                apiMessages.push({ role: chat.role, content: chat.content });
            });
        }

        // 3. Naya user message bhi list mein add karein
        apiMessages.push({ role: "user", content: userMessage });

        // 4. Groq API ko hit maaren
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: "llama-3.3-70b-versatile",
                messages: apiMessages,
                temperature: 0.7
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const aiReply = response.data.choices[0].message.content;

        // 5. User ka message aur AI ka jawab Chupke se Supabase mein save karein (Bina wait kiye background mein)
        supabase.from('chat_history').insert([
            { session_id: sessionId, role: 'user', content: userMessage },
            { session_id: sessionId, role: 'assistant', content: aiReply }
        ]).then(({ error }) => {
            if (error) console.error("Database save error:", error);
        });

        return aiReply;

    } catch (error) {
        console.error("Groq API Error:", error.response?.data || error.message);
        return "Yaar seth sahab, lagta hai peeche se internet thora tight hai. Main abhi check karta hu!";
    }
};