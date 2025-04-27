import json
import os
from typing import List, Dict, Any, Optional
from datetime import datetime
import numpy as np

from app.core.config import settings

class AnalysisRepository:
    """文献分析数据访问层"""
    
    def __init__(self):
        """初始化仓库"""
        self.data_dir = settings.DATA_DIR
        self.cache_dir = os.path.join(self.data_dir, "analysis_cache")
        os.makedirs(self.cache_dir, exist_ok=True)
        
    async def save_analysis_result(self, papers: List[Dict[str, Any]], analysis: Dict[str, Any]) -> str:
        """
        保存分析结果
        
        Args:
            papers: 论文列表
            analysis: 分析结果
            
        Returns:
            str: 分析ID
        """
        # 使用时间戳生成唯一ID
        analysis_id = f"analysis_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        # 创建完整的分析结果对象
        analysis_data = {
            "id": analysis_id,
            "timestamp": datetime.now().isoformat(),
            "papers": [{"id": paper.get("id"), "title": paper.get("title")} for paper in papers],
            "paper_count": len(papers),
            "analysis": analysis
        }
        
        # 保存到文件
        file_path = os.path.join(self.cache_dir, f"{analysis_id}.json")
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(analysis_data, f, ensure_ascii=False, indent=2)
            
        return analysis_id
        
    async def get_analysis_by_id(self, analysis_id: str) -> Optional[Dict[str, Any]]:
        """
        根据ID获取分析结果
        
        Args:
            analysis_id: 分析ID
            
        Returns:
            Optional[Dict[str, Any]]: 分析结果，如果找不到则返回None
        """
        file_path = os.path.join(self.cache_dir, f"{analysis_id}.json")
        
        if not os.path.exists(file_path):
            return None
            
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                analysis_data = json.load(f)
            return analysis_data
        except Exception as e:
            print(f"读取分析结果时出错 {analysis_id}: {str(e)}")
            return None
            
    async def get_recent_analyses(self, limit: int = 10) -> List[Dict[str, Any]]:
        """
        获取最近的分析结果
        
        Args:
            limit: 返回结果数量限制
            
        Returns:
            List[Dict[str, Any]]: 最近的分析结果列表
        """
        analyses = []
        
        # 获取所有分析文件
        analysis_files = [f for f in os.listdir(self.cache_dir) if f.startswith("analysis_") and f.endswith(".json")]
        
        # 按修改时间排序
        analysis_files.sort(key=lambda x: os.path.getmtime(os.path.join(self.cache_dir, x)), reverse=True)
        
        # 读取指定数量的分析结果
        for filename in analysis_files[:limit]:
            try:
                file_path = os.path.join(self.cache_dir, filename)
                with open(file_path, 'r', encoding='utf-8') as f:
                    analysis_data = json.load(f)
                analyses.append(analysis_data)
            except Exception as e:
                print(f"读取分析文件时出错 {filename}: {str(e)}")
                
        return analyses
        
    async def generate_chart_data(self, papers: List[Dict[str, Any]], analysis: Dict[str, Any]) -> Dict[str, Any]:
        """
        为文献分析生成图表数据
        
        Args:
            papers: 论文列表
            analysis: 分析结果
            
        Returns:
            Dict[str, Any]: 图表数据
        """
        chart_data = {}
        
        # 1. 年份分布
        years = [paper.get('year', 0) for paper in papers if paper.get('year', 0) > 0]
        if years:
            year_counts = {}
            for year in years:
                year_counts[year] = year_counts.get(year, 0) + 1
                
            chart_data['year_distribution'] = {
                'labels': list(year_counts.keys()),
                'data': list(year_counts.values())
            }
            
        # 2. 期刊分布
        journals = [paper.get('journal', '') for paper in papers if paper.get('journal', '')]
        if journals:
            journal_counts = {}
            for journal in journals:
                journal_counts[journal] = journal_counts.get(journal, 0) + 1
                
            # 只保留最常见的期刊
            top_journals = sorted(journal_counts.items(), key=lambda x: x[1], reverse=True)[:10]
            chart_data['journal_distribution'] = {
                'labels': [j[0] for j in top_journals],
                'data': [j[1] for j in top_journals]
            }
            
        # 3. 关键词频率（如果分析结果中有提供）
        if analysis and 'keywords' in analysis:
            keywords = analysis['keywords']
            if isinstance(keywords, dict):
                # 如果是字典形式，直接使用
                chart_data['keyword_frequency'] = {
                    'labels': list(keywords.keys())[:20],  # 只显示前20个
                    'data': list(keywords.values())[:20]
                }
            elif isinstance(keywords, list):
                # 如果是列表形式，需要计算频率
                keyword_counts = {}
                for kw in keywords:
                    if isinstance(kw, dict) and 'word' in kw and 'count' in kw:
                        keyword_counts[kw['word']] = kw['count']
                    elif isinstance(kw, str):
                        keyword_counts[kw] = keyword_counts.get(kw, 0) + 1
                        
                # 按频率排序
                top_keywords = sorted(keyword_counts.items(), key=lambda x: x[1], reverse=True)[:20]
                chart_data['keyword_frequency'] = {
                    'labels': [k[0] for k in top_keywords],
                    'data': [k[1] for k in top_keywords]
                }
                
        # 4. 性能指标数据（如果分析结果中有提供）
        if analysis and 'performance_metrics' in analysis:
            metrics = analysis['performance_metrics']
            if isinstance(metrics, dict):
                # 处理性能指标数据
                for metric_name, metric_data in metrics.items():
                    if isinstance(metric_data, dict) and 'values' in metric_data:
                        values = metric_data['values']
                        if values:
                            try:
                                chart_data[f'{metric_name}_trend'] = {
                                    'labels': list(range(len(values))),
                                    'data': values
                                }
                            except Exception as e:
                                print(f"处理性能指标数据时出错 {metric_name}: {str(e)}")
                                
        return chart_data 