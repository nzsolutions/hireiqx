

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
import json

router = APIRouter(prefix="/api/export", tags=["export"])

@router.post("/prepare-pdf")
async def prepare_pdf_export(payload: dict):
    """Prepare data for PDF export (frontend will handle actual PDF generation)"""
    
    elements = payload.get("elements", [])
    canvas_size = payload.get("canvasSize", {"width": 794, "height": 1123})
    background = payload.get("background", {"color": "#ffffff"})
    
    # Return data for frontend to render and export
    return {
        "success": True,
        "elements": elements,
        "canvasSize": canvas_size,
        "background": background,
        "message": "Ready for PDF export"
    }

@router.post("/save-json")
async def save_as_json(payload: dict):
    """Return JSON data for download"""
    return JSONResponse(content=payload)