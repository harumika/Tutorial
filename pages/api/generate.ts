import type { NextApiRequest, NextApiResponse } from 'next'
import Anthropic from '@anthropic-ai/sdk'

interface ProposalConfig {
  company_name: string
  project_name: string
  target_audience: string
  industry: string
  challenges: string[]
  solutions: string[]
  objectives: string[]
  budget_range: string
  timeline: string
  additional_info: string
}

type ResponseData = {
  proposal?: string
  error?: string
}

function formatList(items: string[]): string {
  if (!items || items.length === 0) {
    return '（指定なし）'
  }
  return items.map(item => `- ${item}`).join('\n')
}

function buildPrompt(config: ProposalConfig): string {
  const company_name = config.company_name || '貴社'
  const project_name = config.project_name || '新規プロジェクト'
  const target_audience = config.target_audience || 'ビジネスリーダー'
  const industry = config.industry || '一般企業'
  const challenges = formatList(config.challenges)
  const solutions = formatList(config.solutions)
  const budget_range = config.budget_range || '要相談'
  const timeline = config.timeline || '3-6ヶ月'
  const objectives = formatList(config.objectives)
  const additional_info = config.additional_info || ''

  return `あなたはプロフェッショナルなビジネス提案書作成の専門家です。
以下の情報に基づいて、説得力のある提案書を作成してください。

# 提案書作成の指示

## 対象情報
- クライアント名: ${company_name}
- プロジェクト名: ${project_name}
- 対象者: ${target_audience}
- 業界: ${industry}

## 課題
${challenges}

## 提案するソリューション
${solutions}

## プロジェクト目標
${objectives}

## 予算範囲
${budget_range}

## 想定期間
${timeline}

## 追加情報
${additional_info}

# 提案書の構成

以下の構成で、プロフェッショナルで説得力のある提案書を作成してください：

1. **表紙**
   - プロジェクト名
   - 提案先企業名
   - 提案日
   - 提案元情報

2. **エグゼクティブサマリー**
   - 提案の概要を簡潔に（3-5文程度）
   - 主要な価値提案

3. **背景と課題**
   - クライアントが直面している課題の分析
   - 市場環境や業界トレンド
   - 課題解決の重要性

4. **提案内容**
   - ソリューションの詳細
   - アプローチ方法
   - 期待される成果

5. **実装計画**
   - フェーズ別の実施内容
   - マイルストーン
   - スケジュール

6. **コストと投資対効果**
   - 予算の概算
   - ROI（投資対効果）の見込み
   - コスト削減や収益向上の予測

7. **リスクと対策**
   - 想定されるリスク
   - リスク軽減策

8. **期待される効果**
   - 定量的な効果
   - 定性的な効果
   - 長期的な価値

9. **実績と強み**
   - 類似プロジェクトの実績
   - チームの専門性
   - 競合優位性

10. **まとめと次のステップ**
    - 提案のまとめ
    - 具体的なネクストアクション
    - 問い合わせ先

出力はMarkdown形式で、見出し、箇条書き、表などを適切に使用して、読みやすく構造化してください。
専門的でありながら、わかりやすい言葉を使用してください。`
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  // POSTメソッドのみ許可
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const config: ProposalConfig = req.body

    // 基本的なバリデーション
    if (!config.project_name || !config.challenges || config.challenges.length === 0) {
      return res.status(400).json({
        error: 'プロジェクト名と課題は必須です'
      })
    }

    if (!config.solutions || config.solutions.length === 0) {
      return res.status(400).json({
        error: 'ソリューションは必須です'
      })
    }

    // API キーの確認
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return res.status(500).json({
        error: 'ANTHROPIC_API_KEY が設定されていません'
      })
    }

    // Anthropic クライアントの初期化
    const anthropic = new Anthropic({
      apiKey: apiKey,
    })

    // プロンプトの構築
    const prompt = buildPrompt(config)

    // Claude APIで提案資料を生成
    const message = await anthropic.messages.create({
      model: 'claude-opus-4-5-20251101',
      max_tokens: 8000,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    // レスポンスからテキストを抽出
    const proposal = message.content[0].type === 'text'
      ? message.content[0].text
      : ''

    return res.status(200).json({ proposal })

  } catch (error: any) {
    console.error('Error generating proposal:', error)

    return res.status(500).json({
      error: error.message || '提案書の生成中にエラーが発生しました'
    })
  }
}
