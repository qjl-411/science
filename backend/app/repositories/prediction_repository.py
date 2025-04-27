import json
import os
from typing import List, Dict, Any, Optional
from pathlib import Path
import glob

from app.core.config import settings

class PredictionRepository:
    """预测数据访问层"""
    
    def __init__(self):
        """初始化仓库"""
        self.predictions_dir = settings.PREDICTIONS_DIR
        os.makedirs(self.predictions_dir, exist_ok=True)
        
    async def get_all_predictions(self) -> List[Dict[str, Any]]:
        """
        获取所有预测结果
        
        Returns:
            List[Dict[str, Any]]: 预测结果列表
        """
        predictions = []
        
        # 查找所有预测结果 (CIF文件)
        for filename in glob.glob(os.path.join(self.predictions_dir, "pred_*.cif")):
            try:
                prediction_id = os.path.basename(filename).replace('.cif', '')
                prediction = await self.get_prediction_by_id(prediction_id)
                if prediction:
                    predictions.append(prediction)
            except Exception as e:
                print(f"处理预测文件时出错 {filename}: {str(e)}")
                
        return predictions
        
    async def get_prediction_by_id(self, prediction_id: str) -> Optional[Dict[str, Any]]:
        """
        根据ID获取预测结果
        
        Args:
            prediction_id: 预测ID
            
        Returns:
            Optional[Dict[str, Any]]: 预测结果数据，如果找不到则返回None
        """
        cif_file = os.path.join(self.predictions_dir, f"{prediction_id}.cif")
        params_file = os.path.join(self.predictions_dir, f"{prediction_id}_params.json")
        
        if not os.path.exists(cif_file):
            return None
            
        try:
            # 读取CIF文件
            with open(cif_file, 'r', encoding='utf-8') as f:
                structure = f.read()
                
            # 读取参数文件
            structure_params = {}
            if os.path.exists(params_file):
                with open(params_file, 'r', encoding='utf-8') as f:
                    structure_params = json.load(f)
                    
            # 构建预测结果
            prediction = {
                'id': prediction_id,
                'formula': structure_params.get('formula', prediction_id),
                'structure': structure,
                'composition_chart': f'/static/predictions/{prediction_id}_composition.png',
                'element_distribution': f'/static/predictions/{prediction_id}_distribution.png',
                'structure_params': structure_params
            }
            
            return prediction
            
        except Exception as e:
            print(f"读取预测结果时出错 {prediction_id}: {str(e)}")
            return None
            
    async def get_prediction_reasoning(self) -> Optional[str]:
        """
        获取预测推理过程
        
        Returns:
            Optional[str]: 预测推理过程，如果找不到则返回None
        """
        reasoning_file = os.path.join(self.predictions_dir, 'latest_reasoning.txt')
        
        if not os.path.exists(reasoning_file):
            return None
            
        try:
            with open(reasoning_file, 'r', encoding='utf-8') as f:
                content = f.read()
            return content
        except Exception as e:
            print(f"读取推理过程时出错: {str(e)}")
            return None
            
    async def get_prediction_content(self) -> Optional[str]:
        """
        获取预测内容
        
        Returns:
            Optional[str]: 预测内容，如果找不到则返回None
        """
        content_file = os.path.join(self.predictions_dir, 'latest_content.txt')
        
        if not os.path.exists(content_file):
            return None
            
        try:
            with open(content_file, 'r', encoding='utf-8') as f:
                content = f.read()
            return content
        except Exception as e:
            print(f"读取预测内容时出错: {str(e)}")
            return None 