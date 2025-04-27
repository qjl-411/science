from datetime import datetime
import os
from pathlib import Path
import re
from PyPDF2 import PdfReader

class Paper:
    """论文数据模型"""
    
    def __init__(self, file_path):
        self.file_path = str(file_path)
        self.file_name = os.path.basename(self.file_path)
        self.id = self._extract_id()
        self.title = self._extract_title()
        self.published_date = self._extract_date()
        self.abstract = self._extract_abstract()
        self.authors = self._extract_authors()
        self.journal = self._extract_journal()
    
    def _extract_id(self):
        """从文件名提取ID"""
        return self.file_name.replace('.pdf', '')
        
    def _extract_title(self):
        """从文件名或PDF内容中提取标题"""
        # 首先尝试从文件名获取标题
        title = self.file_name.replace('.pdf', '')
        return title
        
    def _extract_date(self):
        """提取发布日期"""
        # 从文件修改时间获取日期
        timestamp = os.path.getmtime(self.file_path)
        return datetime.fromtimestamp(timestamp).date()
        
    def _extract_abstract(self):
        """从PDF中提取摘要"""
        try:
            reader = PdfReader(self.file_path)
            text = reader.pages[0].extract_text()
            # 尝试找到Abstract部分
            abstract_match = re.search(r'Abstract[:\s]+(.*?)(?=\n\n|\Z)', text, re.DOTALL | re.IGNORECASE)
            if abstract_match:
                return abstract_match.group(1).strip()
            return ""
        except Exception as e:
            print(f"Error extracting abstract from {self.file_name}: {str(e)}")
            return ""
    
    def _extract_authors(self):
        """从PDF提取作者信息"""
        # 实际应用中可能需要更复杂的逻辑，这里简化处理
        return ""
        
    def _extract_journal(self):
        """从PDF提取期刊信息"""
        # 实际应用中可能需要更复杂的逻辑，这里简化处理
        return ""
            
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'title': self.title,
            'published_date': self.published_date.strftime('%Y-%m-%d'),
            'year': self.published_date.year,
            'abstract': self.abstract,
            'authors': self.authors,
            'journal': self.journal,
            'file_name': self.file_name,
            'path': self.file_path
        }
