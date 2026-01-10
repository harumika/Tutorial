# 提案資料自動作成AI

AIを活用して、プロフェッショナルなビジネス提案書を自動生成するシステムです。

## 2つの使い方

### 1. Webアプリケーション版（推奨）
- ブラウザから簡単に利用可能
- 直感的なフォームUIで入力
- Vercelで本番デプロイ可能
- リアルタイムプレビュー＆ダウンロード

### 2. コマンドライン版
- YAML/JSON設定ファイルベース
- 自動化・バッチ処理に最適
- CI/CDパイプラインに組み込み可能

## 特徴

- **高品質な提案書生成**: Claude AI（Opus 4.5）を使用して、説得力のある提案資料を自動作成
- **カスタマイズ可能**: Webフォームまたは設定ファイルで、プロジェクト内容を柔軟に設定
- **構造化された出力**: 表紙からまとめまで、完全な提案書の構成を自動生成
- **Markdown形式**: 読みやすく、さまざまな形式への変換が容易
- **簡単な操作**: Webブラウザまたはコマンドラインから簡単に実行可能

## 生成される提案書の構成

1. 表紙
2. エグゼクティブサマリー
3. 背景と課題
4. 提案内容
5. 実装計画
6. コストと投資対効果
7. リスクと対策
8. 期待される効果
9. 実績と強み
10. まとめと次のステップ

## クイックスタート

### Webアプリケーション版

Vercelにデプロイして使用する方法は [DEPLOYMENT.md](./DEPLOYMENT.md) を参照してください。

**ローカルで実行：**

```bash
# 依存関係のインストール
npm install

# 環境変数の設定
cp .env.example .env.local
# .env.localを編集してANTHROPIC_API_KEYを設定

# 開発サーバーの起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## コマンドライン版のインストール

### 必要要件

- Python 3.8以上
- Anthropic API キー

### セットアップ

1. リポジトリをクローン（またはダウンロード）

```bash
git clone <repository-url>
cd Tutorial
```

2. 依存パッケージのインストール

```bash
pip install -r requirements.txt
```

3. API キーの設定

環境変数にAnthropic API キーを設定します：

```bash
export ANTHROPIC_API_KEY='your-api-key-here'
```

または、`.env`ファイルを作成：

```bash
echo "ANTHROPIC_API_KEY=your-api-key-here" > .env
```

## 使い方

### 基本的な使い方

1. 設定ファイルを作成

`config_template.yaml`をコピーして、プロジェクトに合わせて編集します：

```bash
cp config_template.yaml my_proposal_config.yaml
```

2. 設定ファイルを編集

```yaml
company_name: "株式会社サンプル"
project_name: "DXによる業務効率化プロジェクト"
target_audience: "経営陣・IT部門責任者"
industry: "製造業"

challenges:
  - "既存システムの老朽化により、業務効率が低下している"
  - "部門間のデータ連携が不十分"

solutions:
  - "最新のクラウドベースの統合基幹システムの導入"
  - "AIを活用した自動化ツールの実装"

objectives:
  - "業務処理時間を40%削減する"
  - "データ入力エラーを80%削減する"

budget_range: "5,000万円～8,000万円"
timeline: "6ヶ月"
```

3. 提案書を生成

```bash
python proposal_generator.py my_proposal_config.yaml
```

生成された提案書は `proposal_YYYYMMDD_HHMMSS.md` というファイル名で保存されます。

### コマンドラインオプション

```bash
# 出力ファイル名を指定
python proposal_generator.py config.yaml -o my_proposal.md

# API キーをコマンドラインで指定
python proposal_generator.py config.yaml --api-key YOUR_API_KEY

# ヘルプを表示
python proposal_generator.py --help
```

## サンプル設定ファイル

`examples/` ディレクトリにサンプル設定ファイルがあります：

- `example_config.yaml`: ECサイト構築プロジェクトの例
- `example_config_ai.yaml`: AIソリューション導入の例

サンプルを試す：

```bash
python proposal_generator.py examples/example_config.yaml -o outputs/ec_proposal.md
python proposal_generator.py examples/example_config_ai.yaml -o outputs/ai_proposal.md
```

## 設定ファイルの項目

| 項目 | 説明 | 必須 |
|------|------|------|
| `company_name` | クライアント企業名 | 推奨 |
| `project_name` | プロジェクト名 | 必須 |
| `target_audience` | 提案書の対象者 | 推奨 |
| `industry` | 業界 | 推奨 |
| `challenges` | クライアントの課題（リスト） | 必須 |
| `solutions` | 提案するソリューション（リスト） | 必須 |
| `objectives` | プロジェクトの目標（リスト） | 推奨 |
| `budget_range` | 予算範囲 | 推奨 |
| `timeline` | 想定期間 | 推奨 |
| `additional_info` | 追加情報 | 任意 |

## 出力形式

生成される提案書はMarkdown形式で、以下の特徴があります：

- 見出し、箇条書き、表などを適切に使用した構造化されたドキュメント
- 専門的でありながら読みやすい文章
- PDFやHTML、Wordなど他の形式への変換が容易

### Markdownからの変換例

Pandocを使用してPDFに変換：

```bash
pandoc proposal.md -o proposal.pdf --pdf-engine=xelatex -V CJKmainfont="Noto Sans CJK JP"
```

HTMLに変換：

```bash
pandoc proposal.md -o proposal.html -s --css=style.css
```

## トラブルシューティング

### API キーのエラー

```
エラー: ANTHROPIC_API_KEY が設定されていません
```

環境変数を設定するか、`--api-key`オプションでAPIキーを指定してください。

### 設定ファイルが見つからない

```
エラー: 設定ファイルが見つかりません
```

設定ファイルのパスが正しいか確認してください。

## ライセンス

MIT License

## 貢献

バグ報告や機能リクエストは、GitHubのIssueでお願いします。
プルリクエストも歓迎します！

## サポート

問題が発生した場合は、以下を確認してください：

1. Python 3.8以上がインストールされているか
2. 必要なパッケージがインストールされているか（`pip install -r requirements.txt`）
3. ANTHROPIC_API_KEYが正しく設定されているか
4. 設定ファイルの形式が正しいか（YAMLまたはJSON）

## Vercelへのデプロイ

Webアプリケーション版をVercelにデプロイする詳細な手順は [DEPLOYMENT.md](./DEPLOYMENT.md) を参照してください。

**簡単なデプロイ手順：**

```bash
# Vercel CLIのインストール
npm install -g vercel

# Vercelにログイン
vercel login

# デプロイ
vercel

# 環境変数の設定
vercel env add ANTHROPIC_API_KEY

# 本番デプロイ
vercel --prod
```

## プロジェクト構成

```
Tutorial/
├── pages/                   # Next.jsページ
│   ├── index.tsx           # メインのWebUI
│   ├── _app.tsx            # Appコンポーネント
│   └── api/
│       └── generate.ts     # 提案書生成API
├── styles/                 # CSSスタイル
│   ├── globals.css
│   └── Home.module.css
├── examples/               # サンプル設定ファイル
│   ├── example_config.yaml
│   └── example_config_ai.yaml
├── proposal_generator.py   # CLIツール（Python）
├── config_template.yaml    # 設定テンプレート
├── package.json           # Node.js依存関係
├── requirements.txt       # Python依存関係
├── vercel.json           # Vercel設定
├── README.md             # このファイル
└── DEPLOYMENT.md         # デプロイメントガイド
```

## 今後の改善予定

- [ ] PDFへの直接出力機能
- [ ] テンプレートのカスタマイズ機能
- [ ] 複数言語対応（英語、中国語など）
- [x] Webインターフェースの追加
- [ ] グラフや図表の自動生成
- [ ] 過去の提案書からの学習機能
- [ ] ユーザー認証機能
- [ ] 提案書テンプレートの保存・再利用機能
