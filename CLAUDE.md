# CLAUDE.md

このファイルは、このリポジトリでコードを操作する際のClaude Code (claude.ai/code) へのガイダンスを提供します。

## 開発コマンド

### バックエンド開発
```bash
# バックエンドの依存関係をインストール
cd backend && npm install

# バックエンドサーバーを開始（APIとフロントエンドの両方を提供）
cd backend && npm start

# バックエンドはポート3001で実行され、http://localhost:3001でフロントエンドを含む
```

### フロントエンド開発（代替セットアップ）
```bash
# フロントエンドをポート8080で別途提供
npx http-server public -p 8080 --cors

# バックエンドとフロントエンドの両方を開始
npm run start-all
```

### 環境設定
```bash
# 環境ファイルを作成
cp backend/.env.example backend/.env

# backend/.envで必要な環境変数:
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3001
LLM_MODEL=gpt-5
TTS_VOICE=alloy
TTS_MODEL=gpt-4o-mini-tts
WHISPER_MODEL=whisper-1
```

### ヘルスチェック
```bash
# バックエンドのヘルスチェック
curl http://localhost:3001/health

# Socket.IOライブラリの提供をテスト
curl http://localhost:3001/socket.io/socket.io.js
```

## アーキテクチャ概要

これは、音声認識、AI会話、テキスト読み上げ合成にOpenAI APIを使用したリアルタイム英会話練習アプリケーションです。

### コアアーキテクチャ
- **バックエンド**: リアルタイム通信用のSocket.IOを使用したExpress.jsサーバー（ポート3001）
- **フロントエンド**: マイクアクセス用のWeb Audio APIを使用したVanilla JavaScript SPA（バックエンドまたはポート8080から提供）
- **API**: OpenAI Whisper（音声認識）、GPT-5（会話）、GPT-4o-mini-TTS（音声合成）

### 主要ファイル構造
```
├── backend/
│   ├── server.js              # Socket.IOイベントハンドラーを含むメインサーバー
│   ├── services/OpenAIService.js  # OpenAI API統合レイヤー
│   └── package.json           # バックエンドの依存関係
├── public/
│   └── index.html            # JavaScriptが埋め込まれた完全なSPA
└── package.json              # 便利なスクリプトを含むルートパッケージ
```

### 通信フロー
1. **ユーザー入力**: Web Audio API経由のマイク録音またはテキスト入力
2. **音声処理**: バイナリ音声データをSocket.IO経由でバックエンドに送信
3. **音声認識**: OpenAI Whisper APIが音声をテキストに変換
4. **AI応答**: GPT-5がシナリオに基づいてコンテキストに応じた応答を生成
5. **音声合成**: OpenAI TTSが応答テキストを音声に変換
6. **再生**: Audio API経由でブラウザで音声応答を再生

### Socket.IOイベント
**クライアント → サーバー:**
- `start-session`: シナリオ付きの会話セッションを初期化
- `audio-message`: 録音された音声データを送信（ArrayBuffer）
- `text-message`: テキスト入力を送信
- `reset-session`: 会話履歴をクリア

**サーバー → クライアント:**
- `session-started`: セッション初期化の確認
- `transcript-result`: 音声認識結果
- `ai-response`: AI生成テキスト応答
- `ai-audio`: 合成音声データ（ArrayBuffer）
- `status-update`: 処理ステータス（'transcribing', 'generating', 'synthesizing', 'ready'）
- `error`: エラー通知

### セッション管理
- セッションはsessionIdをキーとしてメモリMapに保存
- 各セッションには以下が含まれる: id、scenario、messagesの配列、isActiveフラグ、createdAtタイムスタンプ
- API効率化のため会話履歴は最新10メッセージに制限
- ソケット切断時にセッションの自動クリーンアップ

### シナリオシステム
カスタムシステムプロンプト付きの5つの事前定義された会話シナリオ:
- `greeting`: 基本的な挨拶と自己紹介
- `restaurant`: 食事の注文とレストランでのやり取り
- `shopping`: 商品の問い合わせと購入
- `travel`: 道案内、宿泊、旅行計画
- `business`: 専門的なコミュニケーションと会議

`OpenAIService.js`の各シナリオには以下が含まれる:
- `systemMessage`: GPTコンテキストプロンプト
- `context`: ログ用の説明
- `prompt`: 日本語での説明（開発参考用）

### エラーハンドリングパターン
- すべてのOpenAI API呼び出しは特定のエラーメッセージ付きのtry-catchでラップ
- ユーザーフレンドリーな日本語メッセージ付きのSocket.IOエラーイベント
- 5秒後の自動消去機能付きのクライアントサイドエラー表示
- マイク許可拒否に対するグレースフルフォールバック

### ブラウザ互換性の注意事項
- Web Audio APIサポートのある最新ブラウザが必要（Chrome/Edge推奨）
- 本番環境でのマイクアクセスにはHTTPSが必要
- 自動再生ポリシーのため音声再生にはユーザーの操作が必要な場合がある
- 404エラーを避けるためSocket.IO CDNライブラリを使用

### 開発デバッグ
- サーバーはすべての主要なイベントとエラーをコンソールにログ出力
- クライアントログはブラウザ開発者ツール（F12）で確認可能
- ステータス更新によりリアルタイムの処理フィードバックを提供
- `/health`でヘルスチェックエンドポイントが利用可能

### パフォーマンスの考慮事項
- 効率性のため音声チャンクはArrayBufferとして処理
- 音声URLとMediaRecorderストリームのメモリクリーンアップ
- メモリ増加を防ぐためメッセージ履歴をトリミング
- 自動再接続機能付きのソケット接続管理