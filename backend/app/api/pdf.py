import os

from fastapi.responses import FileResponse
from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.get("/{file_path:path}")
async def get_pdf(file_path: str):
    """
    返回指定路径的PDF文件
    """
    # 构建完整的文件路径
    full_path = "E:\\code\\MATSCI\\backend\\app\\" + file_path

    # 检查文件是否存在
    if not os.path.isfile(full_path):
        raise HTTPException(status_code=404, detail=f"File not found: {file_path}")

    # 检查文件是否是PDF
    if not file_path.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File is not a PDF")

    # 返回文件
    return FileResponse(
        path=full_path,
        media_type="application/pdf",
        filename=os.path.basename(file_path)
    )
