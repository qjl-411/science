import os
from pathlib import Path
from pydantic_settings import BaseSettings

# 项目根目录
ROOT_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    # API基本配置
    API_V1_STR: str = "/api"
    PROJECT_NAME: str = "MatSciNLP"
    
    # 文件路径配置
    DATA_DIR: Path = ROOT_DIR / "app" / "data"
    PDF_DIR: Path = DATA_DIR / "papers"
    PREDICTIONS_DIR: Path = ROOT_DIR / "app" / "static" / "predictions"
    
    # PDF结果文件路径
    PDF_RESULT_JSON: Path = DATA_DIR / "pdf_result.json"
    
    # DeepSeek API密钥配置
    DEEPSEEK_API_KEY: str = "sk-986a880a580f40b689a3c2966ce7301e"
    DEEPSEEK_BASE_URL: str = "https://api.deepseek.com"
    
    # 确保目录存在
    def validate_dirs(self):
        """确保所有必要的目录都存在"""
        os.makedirs(self.DATA_DIR, exist_ok=True)
        os.makedirs(self.PDF_DIR, exist_ok=True)
        os.makedirs(self.PREDICTIONS_DIR, exist_ok=True)
        
        # 如果没有PDF文件，将MatSciNLP3目录下的PDF文件复制到PDF_DIR
        if not any(self.PDF_DIR.glob("*.pdf")):
            original_pdf_dir = ROOT_DIR / "MatSciNLP3" / "data"
            if original_pdf_dir.exists():
                import shutil
                for pdf_file in original_pdf_dir.glob("*.pdf"):
                    shutil.copy(pdf_file, self.PDF_DIR)
                print(f"已复制PDF文件到 {self.PDF_DIR}")
        
        # 如果没有pdf_result.json，将MatSciNLP3目录下的文件复制到DATA_DIR
        if not self.PDF_RESULT_JSON.exists():
            original_json = ROOT_DIR / "MatSciNLP3" / "src" / "pdf_result.json"
            if original_json.exists():
                import shutil
                shutil.copy(original_json, self.PDF_RESULT_JSON)
                print(f"已复制PDF结果数据到 {self.PDF_RESULT_JSON}")

# 创建全局设置实例
settings = Settings()
settings.validate_dirs()