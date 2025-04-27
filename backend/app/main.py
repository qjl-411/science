from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

# 导入API路由
from app.api import papers, analysis, prediction,pdf

# from backend.app.api import pdf

# 创建FastAPI应用
app = FastAPI(
    title="MatSciNLP API",
    description="材料科学文献分析和预测API",
    version="1.0.0"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 在生产环境中应限制允许的来源
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 挂载静态文件目录
static_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
os.makedirs(os.path.join(static_dir, "predictions"), exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# 注册路由
app.include_router(papers.router, prefix="/papers", tags=["papers"])
app.include_router(analysis.router, prefix="/analysis", tags=["analysis"])
app.include_router(prediction.router, prefix="/prediction", tags=["prediction"])
app.include_router(pdf.router, prefix="/pdf", tags=["pdf"])
@app.get("/")
async def root():
    """健康检查端点"""
    return {"status": "ok", "message": "MatSciNLP API服务正常运行"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
