#!/usr/bin/env python3
"""
提案資料自動作成AI
Automatic Proposal Generation System
"""

import json
import yaml
import os
import argparse
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional
import anthropic


class ProposalGenerator:
    """提案資料を自動生成するクラス"""

    def __init__(self, api_key: Optional[str] = None):
        """
        初期化

        Args:
            api_key: Anthropic API key (環境変数 ANTHROPIC_API_KEY からも取得可能)
        """
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        if not self.api_key:
            raise ValueError("ANTHROPIC_API_KEY が設定されていません")

        self.client = anthropic.Anthropic(api_key=self.api_key)
        self.model = "claude-opus-4-5-20251101"

    def load_config(self, config_path: str) -> Dict:
        """
        設定ファイルを読み込む

        Args:
            config_path: 設定ファイルのパス (.yaml または .json)

        Returns:
            設定データ
        """
        with open(config_path, 'r', encoding='utf-8') as f:
            if config_path.endswith('.yaml') or config_path.endswith('.yml'):
                return yaml.safe_load(f)
            else:
                return json.load(f)

    def generate_proposal(self, config: Dict) -> str:
        """
        提案資料を生成する

        Args:
            config: 提案資料の設定

        Returns:
            生成された提案資料（Markdown形式）
        """
        # プロンプトの構築
        prompt = self._build_prompt(config)

        # Claude APIで提案資料を生成
        message = self.client.messages.create(
            model=self.model,
            max_tokens=8000,
            temperature=0.7,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        return message.content[0].text

    def _build_prompt(self, config: Dict) -> str:
        """
        AIに送信するプロンプトを構築する

        Args:
            config: 提案資料の設定

        Returns:
            プロンプト
        """
        company_name = config.get('company_name', '貴社')
        project_name = config.get('project_name', '新規プロジェクト')
        target_audience = config.get('target_audience', 'ビジネスリーダー')
        industry = config.get('industry', '一般企業')
        challenges = config.get('challenges', [])
        solutions = config.get('solutions', [])
        budget_range = config.get('budget_range', '要相談')
        timeline = config.get('timeline', '3-6ヶ月')
        objectives = config.get('objectives', [])
        additional_info = config.get('additional_info', '')

        prompt = f"""あなたはプロフェッショナルなビジネス提案書作成の専門家です。
以下の情報に基づいて、説得力のある提案書を作成してください。

# 提案書作成の指示

## 対象情報
- クライアント名: {company_name}
- プロジェクト名: {project_name}
- 対象者: {target_audience}
- 業界: {industry}

## 課題
{self._format_list(challenges)}

## 提案するソリューション
{self._format_list(solutions)}

## プロジェクト目標
{self._format_list(objectives)}

## 予算範囲
{budget_range}

## 想定期間
{timeline}

## 追加情報
{additional_info}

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
専門的でありながら、わかりやすい言葉を使用してください。
"""
        return prompt

    def _format_list(self, items: List[str]) -> str:
        """リストをフォーマットする"""
        if not items:
            return "（指定なし）"
        return "\n".join([f"- {item}" for item in items])

    def save_proposal(self, content: str, output_path: str):
        """
        提案資料をファイルに保存する

        Args:
            content: 提案資料の内容
            output_path: 保存先のパス
        """
        output_dir = os.path.dirname(output_path)
        if output_dir and not os.path.exists(output_dir):
            os.makedirs(output_dir)

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(content)

        print(f"✓ 提案資料を保存しました: {output_path}")


def main():
    """メイン関数"""
    parser = argparse.ArgumentParser(
        description='提案資料自動作成AI',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用例:
  python proposal_generator.py config.yaml
  python proposal_generator.py config.yaml -o output/proposal.md
  python proposal_generator.py config.yaml --api-key YOUR_API_KEY
        """
    )

    parser.add_argument(
        'config',
        help='設定ファイルのパス (YAML or JSON)'
    )
    parser.add_argument(
        '-o', '--output',
        default=None,
        help='出力ファイルのパス (デフォルト: proposal_YYYYMMDD_HHMMSS.md)'
    )
    parser.add_argument(
        '--api-key',
        default=None,
        help='Anthropic API key (環境変数 ANTHROPIC_API_KEY からも取得可能)'
    )

    args = parser.parse_args()

    # 出力ファイル名の設定
    if args.output is None:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        args.output = f"proposal_{timestamp}.md"

    try:
        # 提案資料生成システムの初期化
        generator = ProposalGenerator(api_key=args.api_key)

        # 設定ファイルの読み込み
        print(f"設定ファイルを読み込んでいます: {args.config}")
        config = generator.load_config(args.config)

        # 提案資料の生成
        print("提案資料を生成しています...")
        proposal = generator.generate_proposal(config)

        # 提案資料の保存
        generator.save_proposal(proposal, args.output)

        print("\n提案資料の生成が完了しました！")

    except FileNotFoundError:
        print(f"エラー: 設定ファイルが見つかりません: {args.config}")
        return 1
    except ValueError as e:
        print(f"エラー: {e}")
        return 1
    except Exception as e:
        print(f"予期しないエラーが発生しました: {e}")
        import traceback
        traceback.print_exc()
        return 1

    return 0


if __name__ == "__main__":
    exit(main())
