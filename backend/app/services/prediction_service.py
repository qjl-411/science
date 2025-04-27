from typing import List, Dict, Any, Optional
import asyncio
from fastapi import WebSocket
import json

from app.models.predictor import MaterialPredictor
from app.repositories.prediction_repository import PredictionRepository

class PredictionService:
    """材料预测服务层"""
    
    def __init__(self):
        """初始化服务"""
        self.prediction_repository = PredictionRepository()
        
    async def predict_materials(self, text_content: str) -> Dict[str, Any]:
        """
        预测新材料
        
        Args:
            text_content: 文本内容
            
        Returns:
            Dict[str, Any]: 预测结果
        """
        try:
            # 创建预测器实例
            predictor = MaterialPredictor(text_content)
            
            # 预测新材料
            materials = await predictor.predict_materials()
            
            # 创建晶体结构
            visualization_results = await predictor.create_crystal_structures(materials)
            
            if not visualization_results:
                return {
                    'status': 'error',
                    'message': '无法生成材料结构',
                    'materials': materials
                }
                
            # 返回第一个预测结果的ID作为初始显示
            prediction_id = visualization_results[0]['id'] if visualization_results else None
            
            return {
                'status': 'success',
                'prediction_id': prediction_id,
                'materials': materials,
                'visualization_results': visualization_results
            }
            
        except Exception as e:
            return {
                'status': 'error',
                'message': f'预测过程中出错: {str(e)}'
            }
            
    async def stream_prediction(self, websocket: WebSocket, text_content: str):
        """
        流式预测过程
        
        Args:
            websocket: WebSocket连接
            text_content: 文本内容
        """
        try:
            # 创建预测器实例
            predictor = MaterialPredictor(text_content)
            
            # 发送开始消息
            await websocket.send_json({
                'type': 'start',
                'message': '开始预测...'
            })
            
            # 预测新材料（异步操作）
            materials_task = asyncio.create_task(predictor.predict_materials())
            
            # 定期发送进度更新
            progress = 0
            while not materials_task.done():
                progress += 5
                if progress > 90:
                    progress = 90
                    
                await websocket.send_json({
                    'type': 'progress',
                    'progress': progress,
                    'message': f'正在分析文本并预测新材料... {progress}%'
                })
                
                await asyncio.sleep(1)
                
            # 获取预测结果
            materials = await materials_task
            
            await websocket.send_json({
                'type': 'progress',
                'progress': 95,
                'message': '正在生成晶体结构...'
            })
            
            # 创建晶体结构
            visualization_results = await predictor.create_crystal_structures(materials)
            
            # 发送完成消息
            if visualization_results:
                prediction_id = visualization_results[0]['id']
                await websocket.send_json({
                    'type': 'complete',
                    'prediction_id': prediction_id,
                    'message': '预测完成！',
                    'materials': materials,
                    'visualization_results': visualization_results
                })
            else:
                await websocket.send_json({
                    'type': 'error',
                    'message': '无法生成材料结构',
                    'materials': materials
                })
                
        except Exception as e:
            # 发送错误消息
            await websocket.send_json({
                'type': 'error',
                'message': f'预测过程中出错: {str(e)}'
            })
            
    async def get_all_predictions(self) -> Dict[str, Any]:
        """
        获取所有预测结果
        
        Returns:
            Dict[str, Any]: 预测结果列表
        """
        try:
            predictions = await self.prediction_repository.get_all_predictions()
            
            return {
                'status': 'success',
                'predictions': predictions
            }
            
        except Exception as e:
            return {
                'status': 'error',
                'message': f'获取预测结果时出错: {str(e)}'
            }
            
    async def get_prediction_by_id(self, prediction_id: str) -> Dict[str, Any]:
        """
        根据ID获取预测结果
        
        Args:
            prediction_id: 预测ID
            
        Returns:
            Dict[str, Any]: 预测结果
        """
        try:
            prediction = await self.prediction_repository.get_prediction_by_id(prediction_id)
            
            if not prediction:
                return {
                    'status': 'error',
                    'message': f'未找到ID为 {prediction_id} 的预测结果'
                }
                
            return {
                'status': 'success',
                'prediction': prediction
            }
            
        except Exception as e:
            return {
                'status': 'error',
                'message': f'获取预测结果时出错: {str(e)}'
            }
            
    async def get_prediction_reasoning(self) -> Dict[str, Any]:
        """
        获取预测推理过程
        
        Returns:
            Dict[str, Any]: 预测推理过程
        """
        try:
            reasoning = await self.prediction_repository.get_prediction_reasoning()
            
            if not reasoning:
                return {
                    'status': 'error',
                    'message': '未找到预测推理过程'
                }
                
            return {
                'status': 'success',
                'reasoning': reasoning
            }
            
        except Exception as e:
            return {
                'status': 'error',
                'message': f'获取预测推理过程时出错: {str(e)}'
            } 