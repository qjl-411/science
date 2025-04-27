from fastapi import APIRouter, Body, Query, Path, HTTPException
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

from app.services.analysis_service import AnalysisService

# 创建路由器
router = APIRouter()

# 初始化服务
analysis_service = AnalysisService()

# 定义请求模型
class ExtractionRequest(BaseModel):
    text: str

# 定义返回模型
class ExtractionResponse(BaseModel):
    status: str
    extraction: Optional[Dict[str, Any]] = None
    message: Optional[str] = None
    raw_content: Optional[str] = None

class AnalysisRequest(BaseModel):
    query: Optional[str] = None
    time_period: Optional[str] = None
    topics: Optional[List[str]] = None
    paper_ids: Optional[List[str]] = None
    analyze: bool = False

class PaginationInfo(BaseModel):
    current_page: int
    total_pages: int
    total_papers: int
    per_page: int

class AnalysisResponse(BaseModel):
    status: str
    papers: Optional[List[Dict[str, Any]]] = None
    pagination: Optional[PaginationInfo] = None
    analysis: Optional[Dict[str, Any]] = None
    visualizations: Optional[Dict[str, Any]] = None
    analysis_id: Optional[str] = None
    paper_count: Optional[int] = None

class AnalysisDetailResponse(BaseModel):
    analysis: Dict[str, Any]

@router.post("/extract", response_model=ExtractionResponse)
async def extract_information(
    request: ExtractionRequest = Body(...)
):
    """从文本中提取信息"""
    result = await analysis_service.extract_information(request.text)
    return result

@router.post("/literature", response_model=AnalysisResponse)
async def analyze_literature(
    request: AnalysisRequest = Body(...),
    page: int = Query(1, description="页码，从1开始"),
    per_page: int = Query(10, description="每页数量")
):
    """分析文献"""
    result = await analysis_service.analyze_literature(
        query=request.query,
        time_period=request.time_period,
        topics=request.topics,
        paper_ids=request.paper_ids,
        page=page,
        per_page=per_page,
        analyze=request.analyze
    )
    return result

@router.get("/literature/{analysis_id}", response_model=AnalysisDetailResponse)
async def get_analysis_by_id(
    analysis_id: str = Path(..., description="分析ID")
):
    """获取分析结果详情"""
    analysis = await analysis_service.get_analysis_by_id(analysis_id)
    
    if not analysis:
        raise HTTPException(status_code=404, detail=f"未找到ID为 {analysis_id} 的分析结果")
        
    return {"analysis": analysis}

@router.get("/recent", response_model=Dict[str, List[Dict[str, Any]]])
async def get_recent_analyses(
    limit: int = Query(10, description="返回结果数量限制")
):
    """获取最近的分析结果"""
    analyses = await analysis_service.get_recent_analyses(limit)
    return {"analyses": analyses} 