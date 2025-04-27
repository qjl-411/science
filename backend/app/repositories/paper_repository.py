import json
import os
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from pathlib import Path
import glob

from app.core.config import settings
from app.models.paper import Paper

class PaperRepository:
    """论文数据访问层"""
    
    def __init__(self):
        """初始化仓库"""
        self.pdf_dir = settings.PDF_DIR
        self.json_file = settings.PDF_RESULT_JSON
        
    async def get_all_papers(self, time_filter: str = 'all') -> List[Dict[str, Any]]:
        """
        获取所有论文数据，支持时间过滤
        
        Args:
            time_filter: 时间过滤器，可选值: 'all', 'last_week', 'last_month', 'last_year', 'last_5_years'
            
        Returns:
            List[Dict[str, Any]]: 论文数据列表
        """
        # 尝试首先从JSON文件加载数据
        papers = await self._load_from_json()
        
        # 如果JSON中没有数据，则从PDF文件加载
        if not papers:
            papers = await self._load_from_pdfs()
            
        # 应用时间过滤
        if time_filter != 'all':
            papers = self._apply_time_filter(papers, time_filter)
            
        # 按日期排序（最新的排在前面）
        papers.sort(key=lambda x: x.get('year', 0), reverse=True)
        
        return papers
        
    async def search_papers(self, query: str, time_filter: str = 'all') -> List[Dict[str, Any]]:
        """
        搜索论文
        
        Args:
            query: 搜索关键词
            time_filter: 时间过滤器
            
        Returns:
            List[Dict[str, Any]]: 匹配的论文列表
        """
        all_papers = await self.get_all_papers(time_filter)
        
        # 如果没有查询词，返回所有论文
        if not query:
            return all_papers
            
        # 对标题和摘要进行模糊搜索
        query = query.lower()
        filtered_papers = [
            paper for paper in all_papers
            if query in paper.get('title', '').lower() or
               query in paper.get('abstract', '').lower() or
               query in paper.get('authors', '').lower() or
               query in paper.get('journal', '').lower()
        ]
        
        return filtered_papers
        
    async def get_paper_by_id(self, paper_id: str) -> Optional[Dict[str, Any]]:
        """
        根据ID获取论文
        
        Args:
            paper_id: 论文ID
            
        Returns:
            Optional[Dict[str, Any]]: 论文数据，如果找不到则返回None
        """
        all_papers = await self.get_all_papers()
        
        for paper in all_papers:
            if str(paper.get('id')) == paper_id:
                return paper
                
        # 检查是否为文件名
        for paper in all_papers:
            if paper.get('file_name') == f"{paper_id}.pdf":
                return paper
                
        return None
        
    async def _load_from_json(self) -> List[Dict[str, Any]]:
        """从JSON文件加载论文数据"""
        print("json file:", self.json_file)
        if not os.path.exists(self.json_file):
            return []
            
        try:
            with open(self.json_file, 'r', encoding='utf-8') as f:
                papers = json.load(f)
                
            # 确保每篇论文都有必要的字段
            for paper in papers:
                if 'id' not in paper and 'Id' in paper:
                    paper['id'] = paper['Id']
                if 'path' not in paper:
                    paper['path'] = f"{paper.get('id')}.pdf"
                    
            return papers
        except Exception as e:
            print(f"从JSON加载论文数据时出错: {str(e)}")
            return []
            
    async def _load_from_pdfs(self) -> List[Dict[str, Any]]:
        """从PDF文件加载论文数据"""
        papers = []
        
        # 获取PDF文件列表
        pdf_files = glob.glob(os.path.join(self.pdf_dir, "*.pdf"))
        
        for file_path in pdf_files:
            try:
                paper = Paper(file_path)
                papers.append(paper.to_dict())
            except Exception as e:
                print(f"处理PDF文件时出错 {file_path}: {str(e)}")
                
        return papers
        
    def _apply_time_filter(self, papers: List[Dict[str, Any]], time_filter: str) -> List[Dict[str, Any]]:
        """应用时间过滤器"""
        today = datetime.now().date()
        filtered_papers = []
        
        for paper in papers:
            # 获取论文的年份
            year = paper.get('year', None)
            if not year:
                try:
                    year = int(paper.get('published_date', '').split('-')[0])
                except (ValueError, IndexError):
                    # 如果无法解析日期，则默认包含该论文
                    filtered_papers.append(paper)
                    continue
            
            # 基于时间过滤
            if time_filter == 'last_week':
                if today - timedelta(days=7) <= datetime(year, 1, 1).date():
                    filtered_papers.append(paper)
            elif time_filter == 'last_month':
                if today - timedelta(days=30) <= datetime(year, 1, 1).date():
                    filtered_papers.append(paper)
            elif time_filter == 'last_year':
                if today.year - 1 <= year:
                    filtered_papers.append(paper)
            elif time_filter == 'last_5_years':
                if today.year - 5 <= year:
                    filtered_papers.append(paper)
            else:
                # 如果过滤器不匹配，则默认包含所有论文
                filtered_papers.append(paper)
                
        return filtered_papers 