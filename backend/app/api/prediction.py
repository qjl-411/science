from fastapi import APIRouter, Body, Query, Path, HTTPException, WebSocket, WebSocketDisconnect
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

from app.services.prediction_service import PredictionService

# 创建路由器
router = APIRouter()

# 初始化服务
prediction_service = PredictionService()

# 定义请求模型
class PredictionRequest(BaseModel):
    text: str

# 定义返回模型
class PredictionResponse(BaseModel):
    status: str
    prediction_id: Optional[str] = None
    materials: Optional[List[Dict[str, float]]] = None
    visualization_results: Optional[List[Dict[str, Any]]] = None
    message: Optional[str] = None

class PredictionDetailResponse(BaseModel):
    status: str
    prediction: Optional[Dict[str, Any]] = None
    message: Optional[str] = None

class PredictionsListResponse(BaseModel):
    status: str
    predictions: List[Dict[str, Any]]
    message: Optional[str] = None

class ReasoningResponse(BaseModel):
    status: str
    reasoning: Optional[str] = None
    message: Optional[str] = None

@router.post("/", response_model=PredictionResponse)
async def predict_materials(
    request: PredictionRequest = Body(...)
):
    """预测新材料"""
    result = await prediction_service.predict_materials(request.text)
    return result

@router.websocket("/stream")
async def stream_prediction(websocket: WebSocket):
    """流式预测过程"""
    await websocket.accept()
    
    try:
        # 接收文本内容
        data = await websocket.receive_json()
        text_content = data.get('text', '')
        
        if not text_content:
            await websocket.send_json({
                'type': 'error',
                'message': '未提供文本内容'
            })
            await websocket.close()
            return
            
        # 启动流式预测
        await prediction_service.stream_prediction(websocket, text_content)
        
    except WebSocketDisconnect:
        print("客户端断开连接")
    except Exception as e:
        print(f"WebSocket错误: {str(e)}")
        try:
            await websocket.send_json({
                'type': 'error',
                'message': f'处理过程中出错: {str(e)}'
            })
        except:
            pass

@router.get("/", response_model=PredictionsListResponse)
async def get_all_predictions():
    """获取所有预测结果"""
    result = await prediction_service.get_all_predictions()
    return result

@router.get("/{prediction_id}", response_model=PredictionDetailResponse)
async def get_prediction_detail(
    prediction_id: str = Path(..., description="预测ID")
):
    """获取预测结果详情"""
    result = await prediction_service.get_prediction_by_id(prediction_id)
    
    if result['status'] == 'error':
        raise HTTPException(status_code=404, detail=result['message'])
        
    return result

@router.get("/reasoning/latest", response_model=ReasoningResponse)
async def get_prediction_reasoning():
    """获取最新的预测推理过程"""
    result = await prediction_service.get_prediction_reasoning()
    
    if result['status'] == 'error':
        raise HTTPException(status_code=404, detail=result['message'])
        
    return result 