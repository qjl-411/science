from typing import List, Dict, Any, Optional
import json
import re
import os
from openai import OpenAI

from app.repositories.analysis_repository import AnalysisRepository
from app.repositories.paper_repository import PaperRepository
from app.core.config import settings

# 导入原始项目的分析模板
EXTRACT_QUERY_TEMPLATE = '''
query：{user_query}
请你提取问题中的关键信息包括时间"time"、研究实体"material"，并严格以json形式输出。

Example：
Input：帮我整理近五年来有关锂电池正极材料的研究报告
Output：
{{
"time"：5
"material"："锂电池正极材料"
}}

your answer：
'''

# 分析文献的模板
ANALYZE_PAPERS_TEMPLATE = '''
作为材料科学专家，请对以下文献进行系统和深入的分析，生成一份详细的研究报告。

文献内容：
{papers_content}

请从以下几个方面进行分析：

1. 研究概述
- 对每篇文献的核心研究内容进行总结
- 分析研究方法和技术路线
- 讨论主要研究成果和创新点

2. 性能分析
- 提取并对比各材料的关键性能指标
- 分析性能提升的方法和机制
- 讨论性能优化的瓶颈和解决方案

3. 应用场景
- 分析各材料的潜在应用领域
- 讨论产业化可能性
- 评估实际应用中的优势和挑战

4. 发展趋势
- 总结研究热点和发展方向
- 预测未来可能的突破点
- 分析行业发展趋势

请严格按照以下JSON格式输出：
{{
    "summary": {{
        "overview": "整体研究概述...",
        "key_findings": [
            "主要发现1",
            "主要发现2",
            "主要发现3"
        ],
        "performance_analysis": "性能分析总结...",
        "applications": "应用前景分析...",
        "future_trends": "未来发展趋势..."
    }},
    "trends": [
        "研究趋势1",
        "研究趋势2",
        "研究趋势3"
    ],
    "materials": [
        {{
            "name": "材料名称",
            "key_properties": "关键性能指标",
            "advantages": "优势",
            "challenges": "面临的挑战"
        }}
    ],
    "performance": [
        {{
            "metric": "性能指标名称",
            "description": "详细说明",
            "improvement_methods": "改进方法"
        }}
    ],
    "challenges": [
        {{
            "challenge": "技术挑战",
            "impact": "影响",
            "solutions": "可能的解决方案"
        }}
    ]
}}

注意：
1. 请确保输出是严格的JSON格式
2. 所有字符串都要用双引号
3. 分析要客观、全面、深入
4. 数据要准确可靠
'''


class AnalysisService:
    """文献分析服务层"""

    def __init__(self):
        """初始化服务"""
        self.analysis_repository = AnalysisRepository()
        self.paper_repository = PaperRepository()

        # 初始化 OpenAI 客户端
        self.client = OpenAI(
            api_key=settings.DEEPSEEK_API_KEY,
            base_url=settings.DEEPSEEK_BASE_URL
        )

    def generate_response(self, prompt):
        """调用GPT生成响应"""
        response = self.client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "你是一个专业的电池材料专家。"},
                {"role": "user", "content": prompt}
            ]
        )
        return response.choices[0].message.content

    def extract_time_period(self, query):
        """从查询中提取时间范围"""
        prompt = EXTRACT_QUERY_TEMPLATE.format(user_query=query)
        response = self.generate_response(prompt)

        try:
            # 打印原始响应，用于调试
            print(f"Original time response: {response}")

            # 尝试直接解析JSON
            try:
                result = json.loads(response)
                print(f"Successfully parsed time JSON directly: {result}")
                return result.get('time', 5)  # 默认5年
            except json.JSONDecodeError as e:
                print(f"Direct time JSON parsing failed: {e}")

            # 如果直接解析失败，尝试提取JSON部分
            json_pattern = r'({.*?})'
            json_matches = re.search(json_pattern, response, re.DOTALL)

            if json_matches:
                json_str = json_matches.group(1)
                print(f"Extracted time JSON string: {json_str}")

                # 修复常见的JSON格式错误
                # 1. 替换中文冒号为英文冒号
                json_str = json_str.replace('：', ':')
                # 2. 确保属性名使用双引号
                json_str = re.sub(r'([{,]\s*)([a-zA-Z0-9_\u4e00-\u9fa5]+)(\s*:)', r'\1"\2"\3', json_str)
                # 3. 如果值不是数字，确保使用双引号
                json_str = re.sub(r':\s*([^"{}\[\],\d][^{},\[\]]*?)([,}])', r': "\1"\2', json_str)

                print(f"Fixed time JSON string: {json_str}")

                try:
                    result = json.loads(json_str)
                    print(f"Successfully parsed fixed time JSON: {result}")
                    return result.get('time', 5)
                except json.JSONDecodeError as e2:
                    print(f"Fixed time JSON parsing also failed: {e2}")

            # 使用正则表达式直接提取时间值
            time_pattern = r'"time"\s*:\s*(\d+)'
            time_match = re.search(time_pattern, response)
            if time_match:
                time_val = int(time_match.group(1))
                print(f"Extracted time directly: {time_val}")
                return time_val

            print("All time parsing methods failed, returning default value")
            return 5  # 所有方法都失败时返回默认值

        except Exception as e:
            print(f"Error in extract_time_period: {str(e)}")
            return 5  # 出错时返回默认值

    def extract_topics(self, query):
        """从查询中提取研究主题"""
        prompt = EXTRACT_QUERY_TEMPLATE.format(user_query=query)
        response = self.generate_response(prompt)

        try:
            # 打印原始响应，用于调试
            print(f"Original response: {response}")

            # 尝试直接解析JSON
            try:
                result = json.loads(response)
                print(f"Successfully parsed JSON directly: {result}")
                return result.get('material', '锂电池阴极材料')
            except json.JSONDecodeError as e:
                print(f"Direct JSON parsing failed: {e}")

            # 如果直接解析失败，尝试提取JSON部分
            json_pattern = r'({.*?})'
            json_matches = re.search(json_pattern, response, re.DOTALL)

            if json_matches:
                json_str = json_matches.group(1)
                print(f"Extracted JSON string: {json_str}")

                # 修复常见的JSON格式错误
                # 1. 替换中文冒号为英文冒号
                json_str = json_str.replace('：', ':')
                # 2. 确保属性名使用双引号
                json_str = re.sub(r'([{,]\s*)([a-zA-Z0-9_\u4e00-\u9fa5]+)(\s*:)', r'\1"\2"\3', json_str)
                # 3. 如果值不是数字，确保使用双引号
                json_str = re.sub(r':\s*([^"{}\[\],\d][^{},\[\]]*?)([,}])', r': "\1"\2', json_str)

                print(f"Fixed JSON string: {json_str}")

                try:
                    result = json.loads(json_str)
                    print(f"Successfully parsed fixed JSON: {result}")
                    return result.get('material', '锂电池阴极材料')
                except json.JSONDecodeError as e2:
                    print(f"Fixed JSON parsing also failed: {e2}")

            # 使用正则表达式直接提取材料名称
            material_pattern = r'"material"\s*:\s*"([^"]+)"'
            material_match = re.search(material_pattern, response)
            if material_match:
                material = material_match.group(1)
                print(f"Extracted material directly: {material}")
                return material

            print("All parsing methods failed, returning default value")
            return '锂电池阴极材料'  # 所有方法都失败时返回默认值

        except Exception as e:
            print(f"Error in extract_topics: {str(e)}")
            return '锂电池阴极材料'  # 出错时返回默认值

    async def get_relevant_papers(self, time_period, topics):
        """获取相关文献"""
        # 获取所有论文
        all_papers = await self.paper_repository.get_all_papers()
        print(f"Found {len(all_papers)} total papers")
        # 计算时间范围
        current_year = 2025  # 当前年份
        start_year = current_year - time_period

        # 按时间筛选
        time_filtered = [paper for paper in all_papers
                         if int(paper.get('Date', 0)) >= start_year]

        print(f"Found {len(time_filtered)} papers within time range")

        if not topics:  # 如果没有主题，使用默认值
            topics = "锂电池阴极材料"

        # 构建用于相似度判断的提示
        candidates = [f"{i + 1}、{paper['Title']}" for i, paper in enumerate(time_filtered)]
        judge_prompt = f'''
        candidates = {candidates}

        candidates中每个句子是每篇文献的Title，请你判断其中哪些文献的研究内容与"{topics}"相关，
        并仅仅输出相关的文献标题前面的序号，不输出其它任何无关的内容。

        注意：
        1. 电池阴极==电池正极
        2. 电池阳极==电池负极
        3. 只输出数字序号
        4. 多个序号用逗号分隔
        5. 不要输出其他任何内容
        '''

        # 获取相关文献ID
        response = self.generate_response(judge_prompt)
        print(f"Judge response: {response}")
        paper_indices = [int(num) - 1 for num in re.findall(r'\d+', response) if 0 <= int(num) - 1 < len(time_filtered)]
        print(f"Found paper indices: {paper_indices}")

        # 返回相关文献
        relevant_papers = [time_filtered[i] for i in paper_indices]

        # 按发表年份排序
        relevant_papers.sort(key=lambda x: x.get('year', 0), reverse=True)

        return relevant_papers

    async def analyze_papers(self, papers):
        """分析文献内容"""
        try:
            # 准备文献内容，包含更多细节
            papers_content = "\n\n".join([
                f"""文献{i + 1}:
标题: {paper['Title']}
发表年份: {paper.get('Date', '')}
摘要: {paper.get('Abs', '')}
                """
                for i, paper in enumerate(papers)
            ])

            # 生成分析报告
            prompt = ANALYZE_PAPERS_TEMPLATE.format(papers_content=papers_content)
            response = self.generate_response(prompt)

            # 打印调试信息
            print(f"GPT Response: {response}")

            try:
                analysis = json.loads(response)
                # 添加图表数据处理
                analysis['charts'] = await self.generate_chart_data(papers, analysis)
                return analysis
            except json.JSONDecodeError as e:
                print(f"JSON解析错误: {str(e)}")
                print(f"原始响应: {response}")
                # 返回一个基本的分析结果
                return {
                    "summary": {
                        "overview": "文献分析概述：\n" + papers_content,
                        "key_findings": [
                            f"文献{i + 1}: {paper['title']}"
                            for i, paper in enumerate(papers)
                        ],
                        "performance_analysis": "性能分析待完善",
                        "applications": "应用前景分析待完善",
                        "future_trends": "发展趋势分析待完善"
                    },
                    "trends": [
                        f"研究趋势 {i + 1}" for i in range(3)
                    ],
                    "materials": [
                        {
                            "name": paper['title'].split()[0],
                            "key_properties": "关键性能指标待补充",
                            "advantages": "优势待补充",
                            "challenges": "挑战待补充"
                        }
                        for paper in papers
                    ],
                    "performance": [
                        {
                            "metric": "性能指标",
                            "description": "详细说明待补充",
                            "improvement_methods": "改进方法待补充"
                        }
                    ],
                    "challenges": [
                        {
                            "challenge": "技术挑战",
                            "impact": "影响待分析",
                            "solutions": "解决方案待补充"
                        }
                    ],
                    "charts": {}
                }

        except Exception as e:
            print(f"分析过程错误: {str(e)}")
            return {
                "summary": {
                    "overview": "分析生成失败",
                    "key_findings": [],
                    "performance_analysis": "",
                    "applications": "",
                    "future_trends": ""
                },
                "trends": [],
                "materials": [],
                "performance": [],
                "challenges": [],
                "charts": {}
            }

    async def generate_chart_data(self, papers, analysis):
        """生成用于图表的数据"""
        try:
            return {
                "performance_comparison": {
                    "labels": [m.get('name', '未知材料') for m in analysis.get('materials', [])],
                    "datasets": [
                        {
                            "label": "性能指标",
                            "data": [1] * len(analysis.get('materials', [])),
                        }
                    ]
                },
                "research_focus": {
                    "labels": analysis.get('trends', []),
                    "data": [1] * len(analysis.get('trends', []))
                },
                "challenges_impact": {
                    "labels": [c.get('challenge', '') for c in analysis.get('challenges', [])],
                    "data": [1] * len(analysis.get('challenges', []))
                }
            }
        except Exception as e:
            print(f"图表数据生成错误: {str(e)}")
            return {
                "performance_comparison": {"labels": [], "datasets": [{"label": "性能指标", "data": []}]},
                "research_focus": {"labels": [], "data": []},
                "challenges_impact": {"labels": [], "data": []}
            }

    async def generate_visualizations(self, papers, analysis):
        """生成可视化数据"""
        try:
            # 1. 研究趋势时间线
            years = sorted(set(paper.get('year', 0) for paper in papers))
            papers_by_year = {year: len([p for p in papers if p.get('year', 0) == year])
                              for year in years}

            trend_data = {
                'labels': list(papers_by_year.keys()),
                'datasets': [{
                    'label': '发表数量',
                    'data': list(papers_by_year.values()),
                    'borderColor': 'rgb(75, 192, 192)',
                    'tension': 0.1
                }]
            }

            # 2. 性能对比数据
            performance_data = {
                'labels': [],  # 材料名称
                'capacity': [],  # 比容量数据
                'retention': []  # 容量保持率数据
            }

            # 从分析结果中获取材料列表
            materials = analysis.get('materials', [])
            if isinstance(materials, list) and materials:
                for material in materials:
                    material_name = material.get('name', '')
                    if not material_name:
                        continue

                    # 在所有文献中查找该材料的性能数据
                    capacity = 0
                    retention = 0

                    for paper in papers:
                        title = paper.get('title', '').lower()
                        abstract = paper.get('abstract', '').lower()
                        if material_name.lower() in title or material_name.lower() in abstract:
                            # 提取比容量
                            capacity_match = re.search(r'(\d+\.?\d*)\s*mAh\s*g[-−]1', abstract)
                            if capacity_match and float(capacity_match.group(1)) > capacity:
                                capacity = float(capacity_match.group(1))

                            # 提取容量保持率
                            retention_match = re.search(r'(\d+\.?\d*)%', abstract)
                            if retention_match and float(retention_match.group(1)) > retention:
                                retention = float(retention_match.group(1))

                    if capacity > 0 or retention > 0:
                        performance_data['labels'].append(material_name)
                        performance_data['capacity'].append(capacity)
                        performance_data['retention'].append(retention)

            # 如果没有找到有效数据，添加一些示例数据确保图表能够显示
            if not performance_data['labels']:
                # 添加示例数据
                material_examples = [m.get('name', f'材料{i + 1}') for i, m in enumerate(materials[:3])]
                if not material_examples:
                    material_examples = ['LiFePO4', 'LiCoO2', 'LiMn2O4']

                performance_data['labels'] = material_examples
                performance_data['capacity'] = [140, 165, 120]  # 示例比容量数据
                performance_data['retention'] = [92, 85, 78]  # 示例容量保持率数据

            performance_chart = {
                'labels': performance_data['labels'],
                'datasets': [
                    {
                        'label': '比容量 (mAh g⁻¹)',
                        'data': performance_data['capacity'],
                        'backgroundColor': 'rgba(54, 162, 235, 0.5)',
                        'borderColor': 'rgba(54, 162, 235, 1)',
                        'borderWidth': 1,
                        'yAxisID': 'y-capacity'
                    },
                    {
                        'label': '容量保持率 (%)',
                        'data': performance_data['retention'],
                        'backgroundColor': 'rgba(75, 192, 192, 0.5)',
                        'borderColor': 'rgba(75, 192, 192, 1)',
                        'borderWidth': 1,
                        'yAxisID': 'y-retention'
                    }
                ]
            }

            # 3. 研究主题分布
            topics = analysis.get('materials', ['未分类'])
            topic_distribution = {
                'labels': [m.get('name', '未知材料') for m in topics] if isinstance(topics, list) else ['未分类'],
                'datasets': [{
                    'data': [1] * (len(topics) if isinstance(topics, list) else 1),
                    'backgroundColor': [
                        'rgb(255, 99, 132)',
                        'rgb(54, 162, 235)',
                        'rgb(255, 205, 86)',
                        'rgb(75, 192, 192)',
                        'rgb(153, 102, 255)'
                    ]
                }]
            }

            return {
                'trend_data': trend_data,
                'performance_data': performance_chart,
                'topic_distribution': topic_distribution
            }

        except Exception as e:
            print(f"Error in generate_visualizations: {str(e)}")
            return {
                'trend_data': {'labels': [], 'datasets': [{'label': '发表数量', 'data': []}]},
                'performance_data': {'labels': [], 'datasets': []},
                'topic_distribution': {'labels': ['暂无数据'], 'datasets': [{'data': [1]}]}
            }

    async def extract_information(self, text: str) -> Dict[str, Any]:
        """
        从文本中提取信息

        Args:
            text: 文本内容

        Returns:
            Dict[str, Any]: 提取的信息
        """
        # 构建提示文本
        prompt = f"""分析以下材料科学文本，提取重要信息：

1. 提取所有材料名称和化学式
2. 提取实验方法和条件
3. 提取性能指标和数值
4. 提取研究结论和发现
5. 识别关键的科学术语及其定义

请以JSON格式输出，包含以下字段:
- materials: 材料列表，每个材料包含name和formula字段
- methods: 实验方法列表
- performance: 性能指标列表，每个指标包含metric_name和value字段
- conclusions: 研究结论列表
- terms: 科学术语字典，键为术语，值为定义

文本内容:
{text}

请确保输出是有效的JSON格式。
"""

        try:
            # 调用API进行信息提取
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": "你是一个精通材料科学的AI助手，专注于从科学文本中提取结构化信息。"},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=1500
            )

            # 获取返回内容
            content = response.choices[0].message.content

            # 尝试解析JSON
            try:
                # 查找JSON格式内容
                json_match = re.search(r'```json(.*?)```', content, re.DOTALL)
                if json_match:
                    json_str = json_match.group(1).strip()
                else:
                    # 尝试直接解析整个内容
                    json_str = content

                # 解析JSON
                result = json.loads(json_str)

                return {
                    'status': 'success',
                    'extraction': result
                }

            except json.JSONDecodeError:
                # 如果无法解析JSON，返回原始文本
                return {
                    'status': 'error',
                    'message': '无法解析提取结果为JSON格式',
                    'raw_content': content
                }

        except Exception as e:
            return {
                'status': 'error',
                'message': f'信息提取过程中出错: {str(e)}'
            }

    async def analyze_literature(self,
                                 query: str = None,
                                 time_period: Optional[str] = None,
                                 topics: Optional[List[str]] = None,
                                 paper_ids: Optional[List[str]] = None,
                                 page: int = 1,
                                 per_page: int = 10,
                                 analyze: bool = False) -> Dict[str, Any]:
        """
        分析文献

        Args:
            query: 用户查询
            time_period: 时间周期
            topics: 主题列表
            paper_ids: 论文ID列表
            page: 当前页码
            per_page: 每页数量
            analyze: 是否执行深度分析

        Returns:
            Dict[str, Any]: 分析结果
        """
        # 如果提供了查询，提取时间和主题
        extracted_time = 5
        extracted_topics = None

        if query:
            extracted_time = self.extract_time_period(query)
            extracted_topics = self.extract_topics(query)
            print(f"从查询中提取：时间={extracted_time}年，主题={extracted_topics}")


        all_papers = await self.get_relevant_papers(extracted_time, extracted_topics)


        # 如果需要深度分析，并且有论文可供分析
        if analyze:
            analysis_result = await self.analyze_papers(all_papers)

            # 生成可视化数据
            visualizations = await self.generate_visualizations(all_papers, analysis_result)

            # 保存分析结果
            analysis_id = await self.analysis_repository.save_analysis_result(all_papers, analysis_result)

            return {
                'status': 'success',
                'analysis': analysis_result,
                'visualizations': visualizations,
                'analysis_id': analysis_id,
                'paper_count': len(all_papers)
            }

        # 否则返回分页的论文列表
        total_papers = len(all_papers)
        total_pages = (total_papers + per_page - 1) // per_page if total_papers > 0 else 1

        # 确保页码有效
        page = max(1, min(page, total_pages))

        # 计算当前页的论文
        start_idx = (page - 1) * per_page
        end_idx = start_idx + per_page
        # current_papers = all_papers[start_idx:end_idx]
        # print("all_papers", all_papers)
        # print("current_papers", current_papers)
        return {
            'status': 'success',
            'papers': [{
                'title': paper['Title'],
                'abstract': paper['Abs'],
                'authors': paper['Authors'],
                'journal': paper['Journal'],
                'year': paper['Date'],
                'file_name': paper['Id'],
                "path":paper['path']
            } for paper in all_papers],
            'pagination': {
                'current_page': page,
                'total_pages': total_pages,
                'total_papers': total_papers,
                'per_page': per_page
            },
            'analysis': None,
            'visualizations': None
        }

    async def get_analysis_by_id(self, analysis_id: str) -> Optional[Dict[str, Any]]:
        """
        根据ID获取分析结果

        Args:
            analysis_id: 分析ID

        Returns:
            Optional[Dict[str, Any]]: 分析结果，如果找不到则返回None
        """
        return await self.analysis_repository.get_analysis_by_id(analysis_id)

    async def get_recent_analyses(self, limit: int = 10) -> List[Dict[str, Any]]:
        """
        获取最近的分析结果

        Args:
            limit: 返回结果数量限制

        Returns:
            List[Dict[str, Any]]: 最近的分析结果列表
        """
        return await self.analysis_repository.get_recent_analyses(limit)