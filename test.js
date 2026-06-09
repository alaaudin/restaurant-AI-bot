import axios from 'axios';

async function testBotMemory() {
    const url = 'http://localhost:5000/api/chat';
    const dummyWhatsAppNumber = '923001234567'; // Yeh hamari unique sessionId ban gayi

    try {
        // --- CHAT 1: Introduction aur Order ---
        console.log("⏳ Pehla message bhej rahe hain...");
        const response1 = await axios.post(url, {
            sessionId: dummyWhatsAppNumber,
            message: "Ao salaam alaikum jani! Mera naam umar hai aur mujhe ek beef burger chaihe with double spicy itni spicy ke mera muu laal ho jaaye."
        });

        console.log("\n==================================================");
        console.log("🤖 BOT KA PEHLA JAWAB:");
        console.log(response1.data.reply);
        console.log("==================================================\n");

        // --- CHAT 2: Memory Checking ---
        console.log("⏳ Doosra message bhej rahe hain (Memory Test)...");
        const response2 = await axios.post(url, {
            sessionId: dummyWhatsAppNumber,
            message: "Yaar jani, mera naam kya hai aur maine kya khana mangaaya tha? Zara yaad hai ya bhool gaye?"
        });

        console.log("\n==================================================");
        console.log("🤖 BOT KA DOOSRA JAWAB (MEMORY RESULT):");
        console.log(response2.data.reply);
        console.log("==================================================\n");

    } catch (error) {
        console.error("❌ Checking mein masla aaya:", error.message);
    }
}

testBotMemory();