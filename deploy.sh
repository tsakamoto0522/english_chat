#!/bin/bash
# AWS EC2デプロイスクリプト

set -e

echo "🚀 英会話アプリのデプロイを開始します..."

# 必要なディレクトリを作成
mkdir -p logs

# Node.js依存関係のインストール
echo "📦 依存関係をインストール中..."
cd backend
npm ci --production
cd ..

# PM2がインストールされていない場合はインストール
if ! command -v pm2 &> /dev/null; then
    echo "📦 PM2をインストール中..."
    npm install -g pm2
fi

# 本番環境変数ファイルをコピー
if [ ! -f "backend/.env" ]; then
    echo "⚙️ 環境変数ファイルを設定中..."
    cp backend/.env.production backend/.env
    echo "⚠️  backend/.env ファイルを編集してOpenAI API keyとドメインを設定してください"
fi

# PM2でアプリケーションを起動
echo "🏃 アプリケーションを起動中..."
pm2 start ecosystem.config.js --env production

# PM2の自動起動を設定
pm2 save
pm2 startup

echo "✅ デプロイが完了しました！"
echo "🌍 アプリケーションはポート3001で動作しています"
echo "📊 ログ確認: pm2 logs english-conversation-app"
echo "🔄 再起動: pm2 restart english-conversation-app"
echo "⏹️ 停止: pm2 stop english-conversation-app"