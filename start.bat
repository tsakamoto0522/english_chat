@echo off
echo ===========================================
echo  リアルタイム英会話アプリ セットアップ
echo ===========================================
echo.

REM 依存関係のインストール
echo [1/4] 依存関係をインストール中...
cd backend
if not exist node_modules (
    npm install
    if errorlevel 1 (
        echo エラー: npm install に失敗しました
        pause
        exit /b 1
    )
) else (
    echo 依存関係は既にインストール済みです
)

REM .envファイルの確認
echo.
echo [2/4] 環境変数を確認中...
if not exist .env (
    echo 警告: .envファイルが見つかりません
    echo .env.exampleファイルをコピーして.envを作成してください
    echo その後、OpenAI APIキーを設定してください
    echo.
    pause
)

REM バックエンドサーバーの起動
echo.
echo [3/4] バックエンドサーバーを起動中...
start "Backend Server" cmd /k "npm start"

REM 少し待機
timeout /t 3 /nobreak >nul

REM フロントエンドサーバーの起動
echo.
echo [4/4] フロントエンドサーバーを起動中...

REM Node.jsのhttp-serverを使用
start "Frontend Server" cmd /k "npx http-server ../public -p 8080 --cors"

echo.
echo ===========================================
echo  セットアップ完了！
echo ===========================================
echo.
echo フロントエンド: http://localhost:8080
echo バックエンド: http://localhost:3001
echo.
echo 両方のサーバーが起動したら、
echo ブラウザで http://localhost:8080 にアクセスしてください
echo.
echo Ctrl+C で各サーバーを停止できます
echo.
pause