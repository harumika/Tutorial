import { useState } from 'react'
import Head from 'next/head'
import styles from '../styles/Home.module.css'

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

export default function Home() {
  const [config, setConfig] = useState<ProposalConfig>({
    company_name: '',
    project_name: '',
    target_audience: '',
    industry: '',
    challenges: [''],
    solutions: [''],
    objectives: [''],
    budget_range: '',
    timeline: '',
    additional_info: '',
  })

  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string>('')
  const [error, setError] = useState<string>('')

  const addItem = (field: 'challenges' | 'solutions' | 'objectives') => {
    setConfig({ ...config, [field]: [...config[field], ''] })
  }

  const removeItem = (field: 'challenges' | 'solutions' | 'objectives', index: number) => {
    const newItems = config[field].filter((_, i) => i !== index)
    setConfig({ ...config, [field]: newItems })
  }

  const updateItem = (field: 'challenges' | 'solutions' | 'objectives', index: number, value: string) => {
    const newItems = [...config[field]]
    newItems[index] = value
    setConfig({ ...config, [field]: newItems })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult('')

    try {
      // フィルタリング: 空の項目を削除
      const filteredConfig = {
        ...config,
        challenges: config.challenges.filter(c => c.trim() !== ''),
        solutions: config.solutions.filter(s => s.trim() !== ''),
        objectives: config.objectives.filter(o => o.trim() !== ''),
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filteredConfig),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'エラーが発生しました')
      }

      setResult(data.proposal)
    } catch (err: any) {
      setError(err.message || '予期しないエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const downloadProposal = () => {
    const blob = new Blob([result], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `proposal_${new Date().getTime()}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>提案資料自動作成AI</title>
        <meta name="description" content="AIを活用した提案書自動生成システム" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>提案資料自動作成AI</h1>
        <p className={styles.description}>
          AIを活用して、プロフェッショナルな提案書を自動生成します
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.section}>
            <h2>基本情報</h2>

            <div className={styles.field}>
              <label>クライアント名 *</label>
              <input
                type="text"
                value={config.company_name}
                onChange={(e) => setConfig({ ...config, company_name: e.target.value })}
                required
                placeholder="株式会社サンプル"
              />
            </div>

            <div className={styles.field}>
              <label>プロジェクト名 *</label>
              <input
                type="text"
                value={config.project_name}
                onChange={(e) => setConfig({ ...config, project_name: e.target.value })}
                required
                placeholder="DXによる業務効率化プロジェクト"
              />
            </div>

            <div className={styles.field}>
              <label>対象者</label>
              <input
                type="text"
                value={config.target_audience}
                onChange={(e) => setConfig({ ...config, target_audience: e.target.value })}
                placeholder="経営陣・IT部門責任者"
              />
            </div>

            <div className={styles.field}>
              <label>業界</label>
              <input
                type="text"
                value={config.industry}
                onChange={(e) => setConfig({ ...config, industry: e.target.value })}
                placeholder="製造業"
              />
            </div>
          </div>

          <div className={styles.section}>
            <h2>課題 *</h2>
            {config.challenges.map((challenge, index) => (
              <div key={index} className={styles.listItem}>
                <input
                  type="text"
                  value={challenge}
                  onChange={(e) => updateItem('challenges', index, e.target.value)}
                  placeholder="クライアントが抱える課題を入力"
                  required={index === 0}
                />
                {config.challenges.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem('challenges', index)}
                    className={styles.removeBtn}
                  >
                    削除
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => addItem('challenges')} className={styles.addBtn}>
              + 課題を追加
            </button>
          </div>

          <div className={styles.section}>
            <h2>提案するソリューション *</h2>
            {config.solutions.map((solution, index) => (
              <div key={index} className={styles.listItem}>
                <input
                  type="text"
                  value={solution}
                  onChange={(e) => updateItem('solutions', index, e.target.value)}
                  placeholder="提案するソリューションを入力"
                  required={index === 0}
                />
                {config.solutions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem('solutions', index)}
                    className={styles.removeBtn}
                  >
                    削除
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => addItem('solutions')} className={styles.addBtn}>
              + ソリューションを追加
            </button>
          </div>

          <div className={styles.section}>
            <h2>プロジェクト目標</h2>
            {config.objectives.map((objective, index) => (
              <div key={index} className={styles.listItem}>
                <input
                  type="text"
                  value={objective}
                  onChange={(e) => updateItem('objectives', index, e.target.value)}
                  placeholder="プロジェクトの目標を入力"
                />
                {config.objectives.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem('objectives', index)}
                    className={styles.removeBtn}
                  >
                    削除
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => addItem('objectives')} className={styles.addBtn}>
              + 目標を追加
            </button>
          </div>

          <div className={styles.section}>
            <h2>その他情報</h2>

            <div className={styles.field}>
              <label>予算範囲</label>
              <input
                type="text"
                value={config.budget_range}
                onChange={(e) => setConfig({ ...config, budget_range: e.target.value })}
                placeholder="5,000万円～8,000万円"
              />
            </div>

            <div className={styles.field}>
              <label>想定期間</label>
              <input
                type="text"
                value={config.timeline}
                onChange={(e) => setConfig({ ...config, timeline: e.target.value })}
                placeholder="6ヶ月"
              />
            </div>

            <div className={styles.field}>
              <label>追加情報</label>
              <textarea
                value={config.additional_info}
                onChange={(e) => setConfig({ ...config, additional_info: e.target.value })}
                placeholder="実績、特記事項など"
                rows={4}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={styles.submitBtn}
          >
            {loading ? '生成中...' : '提案書を生成'}
          </button>
        </form>

        {error && (
          <div className={styles.error}>
            <h3>エラー</h3>
            <p>{error}</p>
          </div>
        )}

        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              <h2>生成された提案書</h2>
              <button onClick={downloadProposal} className={styles.downloadBtn}>
                Markdownをダウンロード
              </button>
            </div>
            <pre className={styles.preview}>{result}</pre>
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <p>Powered by Claude AI (Opus 4.5)</p>
      </footer>
    </div>
  )
}
