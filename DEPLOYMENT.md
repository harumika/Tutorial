# Vercel デプロイメントガイド

このドキュメントでは、提案資料自動作成AIをVercelに本番デプロイする手順を説明します。

## 前提条件

- Node.js 18.0以上がインストールされていること
- npmまたはyarnがインストールされていること
- Vercelアカウント（[vercel.com](https://vercel.com)で無料登録可能）
- Anthropic API Key（[console.anthropic.com](https://console.anthropic.com)で取得）

## ローカルでの動作確認

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local` ファイルを作成し、Anthropic API Keyを設定します：

```bash
cp .env.example .env.local
```

`.env.local` を編集：

```env
ANTHROPIC_API_KEY=your-actual-api-key-here
```

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いて動作確認します。

### 4. ビルドテスト

本番環境と同じビルドを実行して確認：

```bash
npm run build
npm run start
```

## Vercelへのデプロイ

### 方法1: Vercel CLIを使用（推奨）

#### 1. Vercel CLIのインストール

```bash
npm install -g vercel
```

#### 2. Vercelにログイン

```bash
vercel login
```

ブラウザが開き、認証を求められます。

#### 3. 初回デプロイ

プロジェクトのルートディレクトリで以下を実行：

```bash
vercel
```

対話形式で以下の質問に答えます：

- `Set up and deploy "~/Tutorial"?` → **Y**
- `Which scope do you want to deploy to?` → アカウントを選択
- `Link to existing project?` → **N**
- `What's your project's name?` → `proposal-generator` （任意の名前）
- `In which directory is your code located?` → `./` （Enter）

#### 4. 環境変数の設定

Vercelダッシュボードまたはコマンドラインで環境変数を設定します：

**コマンドラインから：**

```bash
vercel env add ANTHROPIC_API_KEY
```

プロンプトが表示されたら：
- 環境を選択（Production, Preview, Development）
- API Keyの値を入力

**または、Vercelダッシュボードから：**

1. [Vercel Dashboard](https://vercel.com/dashboard) にアクセス
2. プロジェクトを選択
3. **Settings** → **Environment Variables**
4. 以下を追加：
   - Name: `ANTHROPIC_API_KEY`
   - Value: あなたのAnthropic API Key
   - Environment: Production, Preview, Development すべて選択

#### 5. 本番デプロイ

```bash
vercel --prod
```

デプロイが完了すると、本番URLが表示されます（例：`https://proposal-generator.vercel.app`）

### 方法2: GitHubと連携（自動デプロイ）

#### 1. GitHubにプッシュ

```bash
git add .
git commit -m "feat: Vercel deployment configuration"
git push -u origin claude/automate-proposal-creation-qppIV
```

#### 2. Vercelダッシュボードから連携

1. [Vercel Dashboard](https://vercel.com/dashboard) にアクセス
2. **Add New...** → **Project**
3. **Import Git Repository** で GitHubリポジトリをインポート
4. リポジトリを選択（`Tutorial`）
5. **Configure Project** で以下を設定：
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`
6. **Environment Variables** で `ANTHROPIC_API_KEY` を追加
7. **Deploy** をクリック

以降、指定したブランチへのプッシュで自動的にデプロイされます。

## デプロイ後の確認

### 1. デプロイメントの確認

Vercel ダッシュボードで：
- デプロイメントのステータスを確認
- ビルドログを確認
- ドメイン設定を確認

### 2. 動作テスト

デプロイされたURLにアクセスし、以下を確認：
- フォームが正しく表示されるか
- 提案書が生成できるか
- ダウンロード機能が動作するか

### 3. エラーの確認

エラーが発生した場合：
- Vercel ダッシュボードの **Logs** タブでログを確認
- 環境変数が正しく設定されているか確認
- ビルドエラーがないか確認

## カスタムドメインの設定（オプション）

### 1. ドメインの追加

Vercelダッシュボードで：
1. プロジェクトを選択
2. **Settings** → **Domains**
3. カスタムドメインを追加
4. DNSレコードを設定（指示に従う）

### 2. DNS設定例

```
Type: CNAME
Name: proposal (または @)
Value: cname.vercel-dns.com
```

## トラブルシューティング

### ビルドエラー

```bash
# ローカルでビルドを確認
npm run build
```

エラーがある場合は修正してから再デプロイ。

### 環境変数が反映されない

環境変数を変更した後は、再デプロイが必要です：

```bash
vercel --prod
```

### API エラー

- `ANTHROPIC_API_KEY が設定されていません`
  → Vercelの環境変数を確認

- `Rate limit exceeded`
  → Anthropic APIの使用制限を確認

### パフォーマンス最適化

大量のリクエストが予想される場合：
- Vercel Proプランへのアップグレードを検討
- リクエストのキャッシング実装
- レート制限の実装

## 継続的なデプロイメント

GitHub連携を設定している場合、以下のワークフローで自動デプロイされます：

1. ローカルでコードを変更
2. GitHubにプッシュ
3. Vercelが自動的にビルド＆デプロイ
4. プレビューURLで確認
5. 問題なければmainブランチにマージして本番デプロイ

## コマンド一覧

```bash
# ローカル開発
npm run dev

# ビルド
npm run build

# 本番モードで起動（ローカル）
npm run start

# Vercel にログイン
vercel login

# プレビューデプロイ
vercel

# 本番デプロイ
vercel --prod

# 環境変数の追加
vercel env add ANTHROPIC_API_KEY

# 環境変数の一覧
vercel env ls

# プロジェクトの削除
vercel remove [project-name]
```

## セキュリティのベストプラクティス

1. **API Keyの管理**
   - `.env.local` をGitにコミットしない（.gitignoreに含める）
   - Vercelの環境変数を使用
   - 定期的にAPI Keyをローテーション

2. **レート制限**
   - 必要に応じてAPI呼び出しのレート制限を実装
   - 悪用を防ぐためのCAPTCHAの検討

3. **CORS設定**
   - 必要に応じてCORSポリシーを設定

## サポート

問題が発生した場合：
1. [Vercel ドキュメント](https://vercel.com/docs)を確認
2. [Anthropic ドキュメント](https://docs.anthropic.com/)を確認
3. GitHubのIssueで報告

## 参考リンク

- [Vercel公式ドキュメント](https://vercel.com/docs)
- [Next.js公式ドキュメント](https://nextjs.org/docs)
- [Anthropic API ドキュメント](https://docs.anthropic.com/)
