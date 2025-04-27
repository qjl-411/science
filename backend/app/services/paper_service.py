from typing import List, Dict, Any, Optional
from app.repositories.paper_repository import PaperRepository

class PaperService:
    """论文服务层"""
    
    def __init__(self):
        """初始化服务"""
        self.paper_repository = PaperRepository()
        
    async def get_all_papers(self, time_filter: str = 'all', page: int = 1, per_page: int = 10) -> Dict[str, Any]:
        """
        获取所有论文，支持分页和时间过滤
        
        Args:
            time_filter: 时间过滤器，可选值: 'all', 'last_week', 'last_month', 'last_year', 'last_5_years'
            page: 当前页码，从1开始
            per_page: 每页数量
            
        Returns:
            Dict[str, Any]: 包含论文列表和分页信息
        """
        # 获取符合时间过滤条件的所有论文
        all_papers = await self.paper_repository.get_all_papers(time_filter)
        
        # 计算分页
        total_papers = len(all_papers)
        total_pages = (total_papers + per_page - 1) // per_page if total_papers > 0 else 1
        
        # 确保页码有效
        page = max(1, min(page, total_pages))
        
        # 计算当前页的论文
        start_idx = (page - 1) * per_page
        end_idx = start_idx + per_page
        current_papers = all_papers[start_idx:end_idx]
        
        # 构建响应
        return {
            'papers': current_papers,
            'pagination': {
                'current_page': page,
                'total_pages': total_pages,
                'total_papers': total_papers,
                'per_page': per_page
            }
        }
        
    async def search_papers(self, query: str, time_filter: str = 'all', page: int = 1, per_page: int = 10) -> Dict[str, Any]:
        """
        搜索论文，支持分页和时间过滤
        
        Args:
            query: 搜索关键词
            time_filter: 时间过滤器
            page: 当前页码，从1开始
            per_page: 每页数量
            
        Returns:
            Dict[str, Any]: 包含搜索结果和分页信息
        """
        # 搜索符合条件的论文
        filtered_papers = await self.paper_repository.search_papers(query, time_filter)
        
        # 计算分页
        total_papers = len(filtered_papers)
        total_pages = (total_papers + per_page - 1) // per_page if total_papers > 0 else 1
        
        # 确保页码有效
        page = max(1, min(page, total_pages))
        
        # 计算当前页的论文
        start_idx = (page - 1) * per_page
        end_idx = start_idx + per_page
        current_papers = filtered_papers[start_idx:end_idx]
        
        # 构建响应
        return {
            'papers': current_papers,
            'pagination': {
                'current_page': page,
                'total_pages': total_pages,
                'total_papers': total_papers,
                'per_page': per_page
            }
        }
        
    async def get_paper_by_id(self, paper_id: str) -> Optional[Dict[str, Any]]:
        """
        根据ID获取论文详情
        
        Args:
            paper_id: 论文ID
            
        Returns:
            Optional[Dict[str, Any]]: 论文详情，如果找不到则返回None
        """
        return await self.paper_repository.get_paper_by_id(paper_id) 