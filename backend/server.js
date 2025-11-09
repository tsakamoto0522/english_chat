const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const OpenAIService = require('./services/OpenAIService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:8080", "http://127.0.0.1:8080"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 3001;

// ミドルウェア
app.use(cors({
  origin: ["http://localhost:8080", "http://127.0.0.1:8080"],
  credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Socket.IOクライアントライブラリを配信
app.get('/socket.io/socket.io.js', (req, res) => {
  res.sendFile(path.join(__dirname, '../node_modules/socket.io/client-dist/socket.io.js'));
});

// OpenAIサービスの初期化
const openaiService = new OpenAIService();

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// セッション管理
const sessions = new Map();

io.on('connection', (socket) => {
  console.log(`クライアント接続: ${socket.id}`);
  
  socket.on('start-session', async (data) => {
    try {
      const sessionId = data.sessionId || socket.id;
      const scenario = data.scenario || 'greeting';
      
      sessions.set(sessionId, {
        id: sessionId,
        scenario: scenario,
        messages: [],
        isActive: true,
        createdAt: new Date()
      });
      
      console.log(`セッション開始: ${sessionId}, シナリオ: ${scenario}`);
      
      socket.emit('session-started', { 
        sessionId: sessionId,
        scenario: scenario,
        message: 'セッションが開始されました。何か話しかけてください！'
      });
      
    } catch (error) {
      console.error('セッション開始エラー:', error);
      socket.emit('error', { message: 'セッションの開始に失敗しました' });
    }
  });
  
  socket.on('audio-message', async (data) => {
    try {
      const { sessionId, audioData, scenario } = data;
      const session = sessions.get(sessionId);
      
      if (!session) {
        socket.emit('error', { message: 'セッションが見つかりません' });
        return;
      }
      
      console.log('音声データ受信、音声認識開始...');
      socket.emit('status-update', { status: 'transcribing' });
      
      // 音声をテキストに変換
      const transcript = await openaiService.transcribeAudio(audioData);
      console.log('音声認識結果:', transcript);
      
      if (!transcript || transcript.trim() === '') {
        socket.emit('error', { message: '音声が認識できませんでした' });
        return;
      }
      
      socket.emit('transcript-result', { transcript });
      socket.emit('status-update', { status: 'generating' });
      
      // セッションに追加
      session.messages.push({ role: 'user', content: transcript });
      
      // AI応答生成
      const response = await openaiService.generateResponse(session.messages, scenario);
      console.log('AI応答:', response);
      
      session.messages.push({ role: 'assistant', content: response });
      
      socket.emit('ai-response', { response });
      socket.emit('status-update', { status: 'synthesizing' });
      
      // 音声合成
      const audioBuffer = await openaiService.synthesizeSpeech(response);
      console.log('音声合成完了');
      
      socket.emit('ai-audio', { audio: audioBuffer });
      socket.emit('status-update', { status: 'ready' });
      
    } catch (error) {
      console.error('音声メッセージ処理エラー:', error);
      socket.emit('error', { message: 'メッセージの処理に失敗しました' });
      socket.emit('status-update', { status: 'error' });
    }
  });
  
  socket.on('text-message', async (data) => {
    try {
      const { sessionId, message, scenario } = data;
      const session = sessions.get(sessionId);
      
      if (!session) {
        socket.emit('error', { message: 'セッションが見つかりません' });
        return;
      }
      
      console.log('テキストメッセージ受信:', message);
      socket.emit('status-update', { status: 'generating' });
      
      // セッションに追加
      session.messages.push({ role: 'user', content: message });
      
      // AI応答生成
      const response = await openaiService.generateResponse(session.messages, scenario);
      console.log('AI応答:', response);
      
      session.messages.push({ role: 'assistant', content: response });
      
      socket.emit('ai-response', { response });
      socket.emit('status-update', { status: 'synthesizing' });
      
      // 音声合成
      const audioBuffer = await openaiService.synthesizeSpeech(response);
      console.log('音声合成完了');
      
      socket.emit('ai-audio', { audio: audioBuffer });
      socket.emit('status-update', { status: 'ready' });
      
    } catch (error) {
      console.error('テキストメッセージ処理エラー:', error);
      socket.emit('error', { message: 'メッセージの処理に失敗しました' });
      socket.emit('status-update', { status: 'error' });
    }
  });
  
  socket.on('reset-session', (data) => {
    const sessionId = data.sessionId;
    if (sessions.has(sessionId)) {
      const session = sessions.get(sessionId);
      session.messages = [];
      console.log(`セッションリセット: ${sessionId}`);
      socket.emit('session-reset', { sessionId });
    }
  });
  
  socket.on('end-session', (data) => {
    const sessionId = data.sessionId;
    if (sessions.has(sessionId)) {
      sessions.delete(sessionId);
      console.log(`セッション終了: ${sessionId}`);
      socket.emit('session-ended', { sessionId });
    }
  });
  
  socket.on('disconnect', () => {
    console.log(`クライアント切断: ${socket.id}`);
    // ソケットIDに関連するセッションをクリーンアップ
    sessions.delete(socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`サーバーがポート${PORT}で起動しました`);
  console.log(`フロントエンド: http://localhost:8080`);
  console.log(`バックエンド: http://localhost:${PORT}`);
  console.log('');
  console.log('環境変数確認:');
  console.log(`OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? '設定済み' : '未設定'}`);
});