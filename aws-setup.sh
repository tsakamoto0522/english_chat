#!/bin/bash
# AWS EC2インスタンス作成スクリプト

set -e

echo "🚀 AWS EC2インスタンスを作成中..."

# 変数設定
KEY_NAME="english-app-key"
SECURITY_GROUP="english-app-sg"
INSTANCE_TYPE="t3.micro"
AMI_ID="ami-0d52744d6551d851e"  # Amazon Linux 2023 (ap-northeast-1)
REGION="ap-northeast-1"

# キーペアの作成
echo "🔑 SSH キーペアを作成中..."
if ! aws ec2 describe-key-pairs --key-names $KEY_NAME --region $REGION &>/dev/null; then
    aws ec2 create-key-pair --key-name $KEY_NAME --region $REGION --query 'KeyMaterial' --output text > ${KEY_NAME}.pem
    chmod 400 ${KEY_NAME}.pem
    echo "✅ キーペア ${KEY_NAME}.pem が作成されました"
else
    echo "ℹ️ キーペア ${KEY_NAME} は既に存在します"
fi

# セキュリティグループの作成
echo "🛡️ セキュリティグループを作成中..."
if ! aws ec2 describe-security-groups --group-names $SECURITY_GROUP --region $REGION &>/dev/null; then
    SECURITY_GROUP_ID=$(aws ec2 create-security-group --group-name $SECURITY_GROUP --description "English App Security Group" --region $REGION --query 'GroupId' --output text)
    
    # インバウンドルールを追加
    aws ec2 authorize-security-group-ingress --group-id $SECURITY_GROUP_ID --protocol tcp --port 22 --cidr 0.0.0.0/0 --region $REGION
    aws ec2 authorize-security-group-ingress --group-id $SECURITY_GROUP_ID --protocol tcp --port 80 --cidr 0.0.0.0/0 --region $REGION  
    aws ec2 authorize-security-group-ingress --group-id $SECURITY_GROUP_ID --protocol tcp --port 443 --cidr 0.0.0.0/0 --region $REGION
    aws ec2 authorize-security-group-ingress --group-id $SECURITY_GROUP_ID --protocol tcp --port 3001 --cidr 0.0.0.0/0 --region $REGION
    
    echo "✅ セキュリティグループ ${SECURITY_GROUP} が作成されました"
else
    echo "ℹ️ セキュリティグループ ${SECURITY_GROUP} は既に存在します"
    SECURITY_GROUP_ID=$(aws ec2 describe-security-groups --group-names $SECURITY_GROUP --region $REGION --query 'SecurityGroups[0].GroupId' --output text)
fi

# EC2インスタンスの起動
echo "💻 EC2インスタンスを起動中..."
INSTANCE_ID=$(aws ec2 run-instances \
    --image-id $AMI_ID \
    --count 1 \
    --instance-type $INSTANCE_TYPE \
    --key-name $KEY_NAME \
    --security-group-ids $SECURITY_GROUP_ID \
    --region $REGION \
    --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=English-Conversation-App}]' \
    --user-data file://user-data.sh \
    --query 'Instances[0].InstanceId' \
    --output text)

echo "⏳ インスタンスの起動を待機中..."
aws ec2 wait instance-running --instance-ids $INSTANCE_ID --region $REGION

# パブリックIPアドレスを取得
PUBLIC_IP=$(aws ec2 describe-instances --instance-ids $INSTANCE_ID --region $REGION --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)

echo "✅ EC2インスタンスが作成されました！"
echo "📋 インスタンス情報:"
echo "   Instance ID: $INSTANCE_ID"
echo "   Public IP: $PUBLIC_IP"
echo "   SSH接続: ssh -i ${KEY_NAME}.pem ec2-user@$PUBLIC_IP"
echo ""
echo "🎯 次のステップ:"
echo "1. SSH接続してアプリケーションをデプロイ"
echo "2. ドメインを設定してHTTPS対応"