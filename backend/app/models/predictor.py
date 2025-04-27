import numpy as np
from pymatgen.core import Structure, Lattice, Element
from pymatgen.io.cif import CifWriter
from pymatgen.symmetry.analyzer import SpacegroupAnalyzer
import matplotlib.pyplot as plt
import os
from openai import OpenAI
import json
import re
from typing import List, Dict, Optional, Any
from pathlib import Path

from app.core.config import settings

class MaterialPredictor:
    """材料预测模型"""
    
    def __init__(self, text_content: str):
        """初始化材料预测器"""
        self.text_content = text_content
        self.output_dir = settings.PREDICTIONS_DIR
        os.makedirs(self.output_dir, exist_ok=True)
        
        # 初始化 DeepSeek API 客户端
        self.client = OpenAI(
            api_key=settings.DEEPSEEK_API_KEY, 
            base_url=settings.DEEPSEEK_BASE_URL
        )

    async def predict_materials(self) -> List[Dict[str, float]]:
        """
        使用DeepSeek API预测新材料
        
        Returns:
            List[Dict[str, float]]: 预测材料的列表，每个材料包含元素和含量
        """
        prompt_template = '''分析以下材料科学文本，完成如下任务：

1. 实体识别和关系抽取：
- 识别出文本中的材料名称、元素、性能指标、实验条件等实体
- 抽取实体之间的组成关系、影响关系、因果关系等
- 以表格形式列出实体和关系

2. 知识图谱构建：
- 基于抽取的实体和关系构建知识图谱
- 使用mermaid图表语法展示知识图谱

3. 新材料预测：
- 基于知识图谱分析材料设计规律
- 预测3-4个可能具有更好性能的新材料分子式
- 解释每个预测材料的设计逻辑

文本内容：
{text}

请按以上步骤依次输出分析结果。对于新材料预测部分，请确保以"预测新材料："作为开头。
'''
        
        try:
            # 清空或创建文件
            reasoning_file = os.path.join(self.output_dir, 'latest_reasoning.txt')
            content_file = os.path.join(self.output_dir, 'latest_content.txt')
            
            # 确保文件不存在
            if os.path.exists(reasoning_file):
                os.remove(reasoning_file)
            if os.path.exists(content_file):
                os.remove(content_file)
            
            # 发送请求给模型
            messages = [{"role": "user", "content": prompt_template.format(text=self.text_content)}]
            response = self.client.chat.completions.create(
                model="deepseek-reasoner",
                messages=messages,
                stream=True
            )

            # 收集响应
            content = ""
            
            with open(reasoning_file, 'w', encoding='utf-8') as rf, \
                 open(content_file, 'w', encoding='utf-8') as cf:
                
                for chunk in response:
                    if hasattr(chunk.choices[0].delta, 'content'):
                        chunk_content = chunk.choices[0].delta.content
                        if chunk_content:
                            # 将每个输出块作为推理过程写入
                            rf.write(chunk_content)
                            rf.flush()
                            os.fsync(rf.fileno())
                            content += chunk_content

                # 完成后写入最终内容
                cf.write(content)
                cf.flush()
                os.fsync(cf.fileno())

            # 提取预测的新材料
            predicted_materials = self._extract_predicted_materials(content)
            
            if not predicted_materials:
                print("未找到预测的新材料，使用默认测试数据")
                return [
                    {"formula": "Li1.2Ta0.4Mn0.4O2", "Li": 1.2, "Ta": 0.4, "Mn": 0.4, "O": 2.0},
                    {"formula": "Li1.5Nb0.2Mn0.3O2", "Li": 1.5, "Nb": 0.2, "Mn": 0.3, "O": 2.0},
                    {"formula": "Li1.3Ta0.3Fe0.4O2", "Li": 1.3, "Ta": 0.3, "Fe": 0.4, "O": 2.0},
                    {"formula": "Li1.4Ta0.2Mn0.4O2", "Li": 1.4, "Ta": 0.2, "Mn": 0.4, "O": 2.0}
                ]

            # 转换为所需的格式
            return self._convert_to_material_dict(predicted_materials)
            
        except Exception as e:
            print(f"材料预测出错: {str(e)}")
            return [
                {"formula": "Li1.2Ta0.4Mn0.4O2", "Li": 1.2, "Ta": 0.4, "Mn": 0.4, "O": 2.0},
                {"formula": "Li1.5Nb0.2Mn0.3O2", "Li": 1.5, "Nb": 0.2, "Mn": 0.3, "O": 2.0},
                {"formula": "Li1.3Ta0.3Fe0.4O2", "Li": 1.3, "Ta": 0.3, "Fe": 0.4, "O": 2.0},
                {"formula": "Li1.4Ta0.2Mn0.4O2", "Li": 1.4, "Ta": 0.2, "Mn": 0.4, "O": 2.0}
            ]

    def _extract_predicted_materials(self, content: str) -> List[str]:
        """从模型输出中提取预测的新材料分子式"""
        try:
            # 确保 content 是字符串
            if content is None:
                print("内容为空")
                return []
            
            if not isinstance(content, str):
                print(f"内容不是字符串类型，而是 {type(content)}")
                content = str(content)
            
            # 尝试多种可能的标记方式
            patterns = [
                # 标准格式: **Li2MnO3**
                r'\*\*((?:[A-Z][a-z]?\d*(?:\.\d+)?)+)\*\*',
                # 无标记格式: Li2MnO3
                r'(?<![a-zA-Z\d\*])((?:[A-Z][a-z]?\d*(?:\.\d+)?){2,})(?![a-zA-Z\d\*])',
                # 带括号格式: (Li2MnO3)
                r'\(((?:[A-Z][a-z]?\d*(?:\.\d+)?)+)\)',
                # 带引号格式: "Li2MnO3" 或 'Li2MnO3'
                r'["\']((?:[A-Z][a-z]?\d*(?:\.\d+)?)+)["\']'
            ]
            
            # 查找"预测新材料"部分
            prediction_section = content
            if "预测新材料" in content:
                prediction_section = content.split("预测新材料")[1]
            
            # 尝试每种模式
            for pattern in patterns:
                chemical_formulas = re.findall(pattern, prediction_section)
                if chemical_formulas:
                    # 过滤掉不符合化学式格式的结果
                    valid_formulas = []
                    for formula in chemical_formulas:
                        # 确保至少包含一个元素和一个数字
                        if re.search(r'[A-Z][a-z]?\d', formula):
                            valid_formulas.append(formula)
                    
                    if valid_formulas:
                        print(f"找到的材料分子式: {valid_formulas}")
                        return valid_formulas
            
            # 如果没有找到，尝试在整个内容中搜索
            for pattern in patterns:
                chemical_formulas = re.findall(pattern, content)
                if chemical_formulas:
                    valid_formulas = []
                    for formula in chemical_formulas:
                        if re.search(r'[A-Z][a-z]?\d', formula):
                            valid_formulas.append(formula)
                    
                    if valid_formulas:
                        print(f"在全文中找到的材料分子式: {valid_formulas}")
                        return valid_formulas
            
            print("未找到预测的新材料分子式")
            return []
        except Exception as e:
            print(f"提取材料分子式时出错: {str(e)}")
            return []

    def _convert_to_material_dict(self, formulas: List[str]) -> List[Dict[str, float]]:
        """将分子式转换为包含元素含量的字典列表"""
        materials = []
        for formula in formulas:
            material = {"formula": formula}
            # 使用正则表达式解析分子式中的元素和含量
            pattern = r'([A-Z][a-z]?)(\d*\.?\d*)'
            matches = re.findall(pattern, formula)
            for element, amount in matches:
                # 如果没有指定数量，默认为1
                amount = float(amount) if amount else 1.0
                material[element] = amount
            materials.append(material)
        return materials

    async def create_crystal_structures(self, materials: List[Dict[str, float]]) -> List[Dict[str, Any]]:
        """为预测的材料创建晶体结构"""
        results = []
        if not materials:
            print("没有收到有效的材料数据")
            return results
        
        for material in materials:
            try:
                if not isinstance(material, dict) or 'formula' not in material:
                    print(f"跳过无效的材料数据: {material}")
                    continue
                    
                # 创建晶体结构
                structure = self._create_rocksalt_structure(material)
                if not structure:
                    print(f"无法为材料创建晶体结构: {material['formula']}")
                    continue
                    
                # 生成唯一标识符
                material_id = f"pred_{abs(hash(material['formula']))}"
                
                # 保存CIF文件
                cif_file = os.path.join(self.output_dir, f"{material_id}.cif")
                self._save_structure_as_cif(structure, cif_file)
                
                # 生成组成图表
                comp_file = os.path.join(self.output_dir, f"{material_id}_composition.png")
                self._plot_composition(material, comp_file)
                
                # 生成元素分布图
                dist_file = os.path.join(self.output_dir, f"{material_id}_distribution.png")
                self._plot_element_distribution(material, dist_file)
                
                # 保存结构参数
                params_file = os.path.join(self.output_dir, f"{material_id}_params.json")
                structure_params = {
                    'formula': material['formula'],  # 在这里保存分子式
                    'lattice_parameter': float(structure.lattice.a),
                    'space_group': str(SpacegroupAnalyzer(structure).get_space_group_symbol()),
                    'atom_count': len(structure)
                }
                with open(params_file, 'w') as f:
                    json.dump(structure_params, f)
                
                # 收集结果
                results.append({
                    'id': material_id,
                    'formula': material['formula'],
                    'structure_file': cif_file,
                    'composition_file': f"/static/predictions/{os.path.basename(comp_file)}",
                    'distribution_file': f"/static/predictions/{os.path.basename(dist_file)}",
                    'structure_params': structure_params
                })
                
            except Exception as e:
                print(f"处理材料 {material.get('formula', '未知')} 时出错: {str(e)}")
                continue
                
        return results

    def _create_rocksalt_structure(self, material):
        """创建基于rocksalt结构的锂基材料晶体结构"""
        try:
            # 解析元素和比例
            formula_dict = {k: v for k, v in material.items() if k != 'formula'}
            
            # 确保包含必要的元素
            if 'Li' not in formula_dict:
                raise ValueError("材料必须包含锂元素")

            li_content = formula_dict['Li']
            
            # 查找过渡金属元素
            transition_metals = ['Mn', 'Fe', 'Co', 'Ni', 'Ti', 'V', 'Cr', 'Nb', 'Ta']
            m_elements = []
            m_contents = []
            
            for metal in transition_metals:
                if metal in formula_dict:
                    m_elements.append(metal)
                    m_contents.append(formula_dict[metal])

            if not m_elements:
                raise ValueError("材料必须包含至少一种过渡金属")

            # 获取氧含量
            o_content = formula_dict.get('O', 2.0)  # 默认O含量为2
            f_content = formula_dict.get('F', 0.0)  # 可选的F含量

            # 创建立方晶格 (rocksalt典型结构)
            # 根据元素含量调整晶格常数，使结构更合理
            base_a = 4.17  # 基础晶格常数 (Å)
            # 根据过渡金属类型微调晶格常数
            metal_factors = {
                'Mn': 1.02, 'Fe': 0.98, 'Co': 0.96, 'Ni': 0.95,
                'Ti': 1.05, 'V': 1.00, 'Cr': 0.97, 'Nb': 1.08, 'Ta': 1.10
            }
            
            # 计算加权平均晶格因子
            total_m_content = sum(m_contents)
            if total_m_content > 0:
                metal_factor = sum(metal_factors.get(m, 1.0) * c for m, c in zip(m_elements, m_contents)) / total_m_content
            else:
                metal_factor = 1.0
            
            # 应用锂含量因子 (锂含量越高，晶格常数越大)
            li_factor = 1.0 + (li_content - 1.0) * 0.03
            
            # 计算最终晶格常数
            a = base_a * metal_factor * li_factor
            
            lattice = Lattice.cubic(a)

            # 定义原子位置和元素
            species = []
            coords = []

            # 添加锂位点 (4a)
            li_positions = [
                [0, 0, 0],
                [0, 0.5, 0.5],
                [0.5, 0, 0.5],
                [0.5, 0.5, 0]
            ]

            # 锂位点只放入适量的锂
            li_sites = min(int(np.ceil(li_content)), len(li_positions))
            for i in range(li_sites):
                species.append("Li")
                coords.append(li_positions[i])

            # 添加过渡金属位点 (4b)
            m_positions = [
                [0.5, 0, 0],
                [0.5, 0.5, 0.5],
                [0, 0.5, 0],
                [0, 0, 0.5]
            ]

            # 分配过渡金属元素到位点，使用更合理的分布
            remaining_m_sites = len(m_positions)
            site_index = 0
            
            # 首先计算每种元素应占据的位点数
            total_sites = {}
            for element, content in zip(m_elements, m_contents):
                # 根据含量比例分配位点
                element_sites = min(int(np.ceil(content * len(m_positions) / total_m_content)), remaining_m_sites)
                total_sites[element] = element_sites
                remaining_m_sites -= element_sites
            
            # 然后按照计算的位点数分配元素
            for element, num_sites in total_sites.items():
                for _ in range(num_sites):
                    if site_index < len(m_positions):
                        species.append(element)
                        coords.append(m_positions[site_index])
                        site_index += 1

            # 添加氧位点 (8c)
            o_positions = [
                [0.25, 0.25, 0.25],
                [0.25, 0.25, 0.75],
                [0.25, 0.75, 0.25],
                [0.25, 0.75, 0.75],
                [0.75, 0.25, 0.25],
                [0.75, 0.25, 0.75],
                [0.75, 0.75, 0.25],
                [0.75, 0.75, 0.75]
            ]

            # 添加氧原子，确保足够的氧原子以平衡电荷
            o_sites = min(int(np.ceil(o_content)), len(o_positions))
            for i in range(o_sites):
                species.append("O")
                coords.append(o_positions[i])

            # 如果有氟，则添加氟原子
            if f_content > 0:
                f_sites = min(int(np.ceil(f_content)), len(o_positions) - o_sites)
                for i in range(o_sites, o_sites + f_sites):
                    if i < len(o_positions):
                        species.append("F")
                        coords.append(o_positions[i])

            # 创建结构
            structure = Structure(lattice, species, coords)
            
            # 使用对称性分析器优化结构
            try:
                analyzer = SpacegroupAnalyzer(structure)
                structure = analyzer.get_refined_structure()
            except Exception as e:
                print(f"优化结构时出错: {str(e)}")
                # 继续使用未优化的结构
            
            return structure

        except Exception as e:
            print(f"创建晶体结构时出错: {str(e)}")
            return None

    def _save_structure_as_cif(self, structure, filename):
        """保存晶体结构为CIF文件"""
        writer = CifWriter(structure)
        writer.write_file(filename)
        return filename

    def _plot_composition(self, material, output_file):
        """绘制材料组成图表"""
        # 准备数据
        elements = []
        contents = []
        for element, content in material.items():
            if element != 'formula':
                elements.append(element)
                contents.append(content)

        # 创建柱状图
        plt.figure(figsize=(8, 6))
        plt.bar(elements, contents)
        plt.title(f'元素组成: {material["formula"]}')
        plt.xlabel('元素')
        plt.ylabel('含量 (mol)')
        plt.tight_layout()
        plt.savefig(output_file)
        plt.close()

    def _plot_element_distribution(self, material, output_file):
        """绘制元素分布饼图"""
        # 准备数据
        elements = []
        contents = []
        for element, content in material.items():
            if element != 'formula':
                elements.append(element)
                contents.append(content)

        # 创建饼图
        plt.figure(figsize=(8, 8))
        plt.pie(contents, labels=elements, autopct='%1.1f%%')
        plt.title(f'元素分布: {material["formula"]}')
        plt.axis('equal')
        plt.savefig(output_file)
        plt.close() 