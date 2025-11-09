const axios = require('axios');
const FormData = require('form-data');

class OpenAIService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.baseURL = 'https://api.openai.com/v1';
        
        if (!this.apiKey) {
            console.error('OPENAI_API_KEY environment variable is not set');
            throw new Error('OpenAI API key is required');
        }

        this.scenarios = {
            greeting: {
                systemMessage: "You are a friendly English conversation partner helping someone practice basic greetings and introductions. Keep responses natural, encouraging, and at a beginner to intermediate level. Ask follow-up questions to keep the conversation flowing.",
                context: "greeting and introduction practice",
                prompt: "あなたは英語学習者の挨拶と自己紹介の練習相手です。自然で励ましの言葉をかけ、初級から中級レベルに適した応答をしてください。会話を続けるために質問を投げかけてください。"
            },
            restaurant: {
                systemMessage: "You are a restaurant server or customer service representative. Help the user practice ordering food, asking about menu items, making reservations, and general restaurant interactions. Be helpful and realistic.",
                context: "restaurant conversation practice",
                prompt: "あなたはレストランのサーバーまたはカスタマーサービス担当者です。食事の注文、メニューについての質問、予約、一般的なレストランでのやり取りの練習を手伝ってください。親切で現実的な応答をしてください。"
            },
            shopping: {
                systemMessage: "You are a helpful shop assistant or fellow customer. Help the user practice asking about prices, sizes, colors, locations of items, and making purchases. Be friendly and patient.",
                context: "shopping conversation practice",
                prompt: "あなたは親切な店員または他の顧客です。価格、サイズ、色、商品の場所についての質問や購入の練習を手伝ってください。親しみやすく忍耐強い応答をしてください。"
            },
            travel: {
                systemMessage: "You are a travel guide, hotel receptionist, or fellow traveler. Help the user practice asking for directions, booking accommodations, discussing travel plans, and navigating travel situations.",
                context: "travel conversation practice",
                prompt: "あなたは観光ガイド、ホテルの受付、または他の旅行者です。道案内、宿泊施設の予約、旅行計画の相談、旅行中の様々な状況への対応の練習を手伝ってください。"
            },
            business: {
                systemMessage: "You are a business professional. Help the user practice formal business conversations, meetings, presentations, networking, and professional communication. Maintain a professional but friendly tone.",
                context: "business conversation practice",
                prompt: "あなたはビジネスプロフェッショナルです。正式なビジネス会話、会議、プレゼンテーション、ネットワーキング、専門的なコミュニケーションの練習を手伝ってください。プロフェッショナルでありながら親しみやすい口調を保ってください。"
            }
        };
    }

    async transcribeAudio(audioBuffer) {
        try {
            const formData = new FormData();
            formData.append('file', Buffer.from(audioBuffer), {
                filename: 'audio.wav',
                contentType: 'audio/wav'
            });
            formData.append('model', 'whisper-1');
            formData.append('language', 'en');

            const response = await axios.post(`${this.baseURL}/audio/transcriptions`, formData, {
                headers: {
                    ...formData.getHeaders(),
                    'Authorization': `Bearer ${this.apiKey}`
                },
                timeout: 30000
            });

            return response.data.text.trim();
        } catch (error) {
            console.error('音声認識エラー:', error.response?.data || error.message);
            throw new Error('音声認識に失敗しました');
        }
    }

    async generateResponse(messages, scenario = 'greeting') {
        try {
            const scenarioConfig = this.scenarios[scenario] || this.scenarios.greeting;
            
            const conversationMessages = [
                {
                    role: 'system',
                    content: scenarioConfig.systemMessage
                },
                ...messages.slice(-10) // 最新10メッセージのみ保持
            ];

            const response = await axios.post(`${this.baseURL}/chat/completions`, {
                model: 'gpt-5',
                messages: conversationMessages,
                max_tokens: 150,
                temperature: 0.7,
                presence_penalty: 0.1,
                frequency_penalty: 0.1
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            });

            return response.data.choices[0].message.content.trim();
        } catch (error) {
            console.error('応答生成エラー:', error.response?.data || error.message);
            throw new Error('AI応答の生成に失敗しました');
        }
    }

    async synthesizeSpeech(text) {
        try {
            const response = await axios.post(`${this.baseURL}/audio/speech`, {
                model: 'gpt-4o-mini-tts',
                input: text,
                voice: 'alloy',
                response_format: 'mp3'
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                responseType: 'arraybuffer',
                timeout: 30000
            });

            return response.data;
        } catch (error) {
            console.error('音声合成エラー:', error.response?.data || error.message);
            throw new Error('音声合成に失敗しました');
        }
    }

    // ヘルスチェック用メソッド
    async testConnection() {
        try {
            const response = await axios.get(`${this.baseURL}/models`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                },
                timeout: 10000
            });
            return { success: true, models: response.data.data.length };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

module.exports = OpenAIService;