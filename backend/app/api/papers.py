from fastapi import APIRouter, Query, Path, HTTPException
from typing import List, Optional
from pydantic import BaseModel

from app.services.paper_service import PaperService

# 创建路由器
router = APIRouter()

# 初始化服务
paper_service = PaperService()

# 定义返回模型
class PaginationInfo(BaseModel):
    current_page: int
    total_pages: int
    total_papers: int
    per_page: int

class PaperResponse(BaseModel):
    papers: List[dict]
    pagination: PaginationInfo

class PaperDetailResponse(BaseModel):
    paper: dict

@router.get("/", response_model=PaperResponse)
async def get_papers(
    time_filter: str = Query("all", description="时间过滤器，可选值: all, last_week, last_month, last_year, last_5_years"),
    page: int = Query(1, description="页码，从1开始"),
    per_page: int = Query(10, description="每页数量")
):
    """获取论文列表，支持分页和时间过滤"""
    result = await paper_service.get_all_papers(time_filter, page, per_page)
    return result

@router.get("/search", response_model=PaperResponse)
async def search_papers(
    query: str = Query(..., description="搜索关键词"),
    time_filter: str = Query("all", description="时间过滤器，可选值: all, last_week, last_month, last_year, last_5_years"),
    page: int = Query(1, description="页码，从1开始"),
    per_page: int = Query(10, description="每页数量")
):
    """搜索论文，支持分页和时间过滤"""
    result = await paper_service.search_papers(query, time_filter, page, per_page)
    return result

@router.get("/{paper_id}", response_model=PaperDetailResponse)
async def get_paper_detail(
    paper_id: str = Path(..., description="论文ID")
):
    """获取论文详情"""
    paper = await paper_service.get_paper_by_id(paper_id)
    
    if not paper:
        raise HTTPException(status_code=404, detail=f"未找到ID为 {paper_id} 的论文")
        
    return {"paper": paper}
