#!/bin/bash
# EC2インスタンス初期化スクリプト

yum update -y

# Node.js 18.x をインストール
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# 必要なパッケージをインストール
yum install -y git nginx certbot python3-certbot-nginx

# Nginxを起動して自動起動を有効化
systemctl start nginx
systemctl enable nginx

# Node.jsアプリケーション用のユーザーを作成
useradd -m -s /bin/bash appuser

# アプリケーション用ディレクトリを作成
mkdir -p /home/appuser/english-app
chown appuser:appuser /home/appuser/english-app

echo "EC2インスタンスの初期設定が完了しました" > /tmp/setup-complete.log