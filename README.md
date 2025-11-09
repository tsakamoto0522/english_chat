# 🎤 リアルタイム英会話アプリ v2.0

OpenAI APIを活用したリアルタイム音声認識・AI会話・音声合成による英会話練習アプリケーションです。

## ✨ 特徴

- **🎙️ リアルタイム音声認識**: OpenAI Whisper APIによる高精度な英語音声認識
- **🤖 AI会話相手**: GPT-3.5-turbo による自然な英会話
- **🔊 音声合成**: OpenAI TTS API による自然な英語音声
- **📝 テキスト入力対応**: 音声とテキスト両方に対応
- **🎭 5つのシナリオ**: 挨拶、レストラン、ショッピング、旅行、ビジネス
- **🌐 モダンUI**: レスポンシブでユーザーフレンドリーなインターフェース
- **⚡ Socket.IO**: リアルタイム双方向通信

## 🚀 セットアップと起動方法

### 必要な環境

- **Node.js** 16.0以上
- **npm** 8.0以上
- **OpenAI API キー**

### 1. OpenAI APIキーの取得

1. [OpenAI Platform](https://platform.openai.com/) でアカウント作成
2. APIキーを取得（課金設定が必要）

### 2. セットアップ手順

#### ステップ1: 依存関係のインストール

```bash
# バックエンドディレクトリに移動
cd backend

# 依存関係をインストール
npm install
```

#### ステップ2: 環境変数の設定

`backend/.env` ファイルにOpenAI APIキーを設定：

```env
# OpenAI API Configuration
OPENAI_API_KEY=sk-your-actual-api-key-here

# Server Configuration
PORT=3001

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080

# OpenAI Model Configuration
LLM_MODEL=gpt-3.5-turbo
TTS_VOICE=alloy
TTS_MODEL=tts-1
WHISPER_MODEL=whisper-1
```

#### ステップ3: サーバーの起動

**方法1: バックエンドサーバーのみで起動（推奨）**
```bash
cd backend
npm start
# http://localhost:3001 でアクセス
```

**方法2: フロントエンドとバックエンドを分離して起動**

*ターミナル1 - バックエンドサーバー起動:*
```bash
cd backend
npm start
```

*ターミナル2 - フロントエンドサーバー起動:*
```bash
# プロジェクトルートディレクトリで実行
npx http-server public -p 8080 --cors
```

#### ステップ4: アプリケーションへのアクセス

- **方法1の場合**: **http://localhost:3001** にアクセス
- **方法2の場合**: **http://localhost:8080** にアクセス

## 📱 使用方法

### 基本操作

1. **接続確認**: 左上のステータスが「接続済み」になることを確認
2. **シナリオ選択**: ドロップダウンメニューから会話シナリオを選択
3. **音声入力**: 🎤ボタンをクリックして話しかける
4. **テキスト入力**: 下部のテキストボックスに英語を入力
5. **音声停止**: 🔇ボタンでAI音声を停止
6. **リセット**: 🔄ボタンで会話履歴をクリア

### 対応シナリオ

| シナリオ | 内容 | 例 |
|---------|------|-----|
| 🤝 挨拶・自己紹介 | 基本的な挨拶と自己紹介 | "Hello, my name is..." |
| 🍽️ レストラン | 注文、予約、問い合わせ | "I'd like to order..." |
| 🛍️ ショッピング | 商品の問い合わせ、購入 | "How much is this?" |
| ✈️ 旅行 | 道案内、宿泊、観光 | "Where is the station?" |
| 💼 ビジネス | 会議、プレゼン、商談 | "Let's schedule a meeting" |

## 🏗️ アーキテクチャ

```
├── backend/                # Node.js + Express + Socket.IO
│   ├── server.js          # メインサーバー（ポート3001）
│   ├── services/          # OpenAI API統合
│   │   └── OpenAIService.js
│   ├── package.json       # バックエンド依存関係
│   ├── .env              # 環境変数（APIキー）
│   └── .env.example      # 環境変数テンプレート
├── public/               # フロントエンド（静的ファイル）
│   └── index.html        # SPA アプリケーション（ポート8080）
├── frontend/             # （予約済み）
├── start.bat            # Windows用起動スクリプト
└── package.json         # プロジェクト設定
```

### 技術スタック

**バックエンド**
- Node.js + Express
- Socket.IO (リアルタイム通信)
- OpenAI API (Whisper, GPT-3.5-turbo, TTS)
- CORS対応

**フロントエンド**
- Vanilla JavaScript (フレームワークレス)
- Web Audio API (音声録音)
- Socket.IO Client (CDN版使用)
- Modern CSS (レスポンシブデザイン)

## 🚨 トラブルシューティング

### 「接続中...」で停止する場合

この問題は以下の原因で発生します：

1. **バックエンドサーバーが未起動**
   ```bash
   cd backend
   npm start
   ```

2. **Socket.IOライブラリの404エラー**
   - CDN版Socket.IOを使用するよう修正済み
   - `public/index.html`で`https://cdn.socket.io/4.7.2/socket.io.min.js`を使用

3. **OpenAI APIキーが未設定**
   - `backend/.env`ファイルの`OPENAI_API_KEY`を確認

4. **ポートの競合**
   - ポート3001（バックエンド）と8080（フロントエンド）が使用可能か確認

5. **CORS設定の問題**
   - バックエンドサーバーのみ使用（ポート3001）を推奨

### よくある問題

#### 1. マイクアクセスが拒否される
- ブラウザ設定でマイクアクセスを許可
- Chrome/Edge の使用を推奨
- HTTPSが必要な場合があります

#### 2. OpenAI API エラー
```bash
# APIキーの確認
cat backend/.env

# 課金状況の確認
# https://platform.openai.com/usage
```

#### 3. Socket.IO接続エラー
- ファイアウォール設定を確認
- ポート3001, 8080が利用可能か確認
- ブラウザのコンソール（F12）でエラーログを確認
- `/socket.io/socket.io.js 404エラー`の場合はCDN版を使用（修正済み）

#### 4. 音声が再生されない
- ブラウザの自動再生ポリシー
- ユーザー操作後に音声再生を試行
- 音声停止ボタンの使用

### デバッグ手順

1. **サーバーログの確認**
   ```bash
   cd backend
   npm start
   # "サーバーがポート3001で起動しました" が表示されることを確認
   ```

2. **ブラウザコンソールの確認**
   - F12を押してデベロッパーツールを開く
   - Console タブでエラーメッセージを確認

3. **接続テスト**
   ```bash
   # バックエンドのヘルスチェック
   curl http://localhost:3001/health
   
   # Socket.IOライブラリの確認
   curl http://localhost:3001/socket.io/socket.io.js
   ```

## 📊 システム要件

### 最小要件
- **OS**: Windows 10/11, macOS 10.14+, Ubuntu 18.04+
- **Node.js**: 16.0+
- **RAM**: 2GB以上
- **ネットワーク**: インターネット接続必須

### 推奨要件
- **Node.js**: 18.0+
- **RAM**: 4GB以上
- **ブラウザ**: Chrome 90+, Edge 90+

## 💰 コスト概算

OpenAI API使用料金（目安）：

| 機能 | 料金 | 使用量例 |
|------|------|----------|
| Whisper (音声認識) | $0.006/分 | 1時間練習: $0.36 |
| GPT-3.5-turbo | $0.0015/1Kトークン | 100往復: $0.30 |
| TTS (音声合成) | $0.015/1Kキャラクター | 100応答: $1.50 |

**1時間の練習**: 約$2-3程度

## 🔒 セキュリティ

- API キーは環境変数で管理
- CORS設定でオリジンを制限
- 音声データはリアルタイム処理（保存なし）
- セッションデータはメモリ内のみ

## 🔧 開発・カスタマイズ

### 最新の修正事項

- **Socket.IOライブラリ**: CDN版を使用するように変更（404エラー解決）
- **サーバー起動**: バックエンドサーバーのみでフロントエンドも配信可能
- **接続問題**: CORS設定とSocket.IO接続の安定化

### API仕様

#### Socket.IO イベント

**クライアント → サーバー**
- `start-session`: セッション開始
- `audio-message`: 音声データ送信
- `text-message`: テキストメッセージ送信
- `reset-session`: セッションリセット
- `end-session`: セッション終了

**サーバー → クライアント**
- `session-started`: セッション開始確認
- `transcript-result`: 音声認識結果
- `ai-response`: AI応答テキスト
- `ai-audio`: AI音声データ
- `status-update`: ステータス更新
- `error`: エラー通知

### 設定のカスタマイズ

`backend/.env` ファイルで以下の設定が可能：

```env
# モデルの変更
LLM_MODEL=gpt-4  # より高精度なモデル
TTS_VOICE=nova   # 音声の種類 (alloy, echo, fable, onyx, nova, shimmer)

# サーバー設定
PORT=3001        # バックエンドポート
```

## 📜 ライセンス

MIT License - 自由に使用・改変・配布可能

## 🙏 謝辞

- OpenAI API
- Socket.IO
- Express.js
- Web Audio API

---

**Happy English Learning! 🎉**