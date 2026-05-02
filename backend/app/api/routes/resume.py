# backend/app/api/routes/resume.py
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.services.llm_extractor import extract_resume_data_with_llm, fill_placeholders_in_template
import json
import hashlib

router = APIRouter(prefix="/api/resume", tags=["resume"])

@router.post("/extract")
async def extract_resume_data(
    resume: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Extract structured data from resume using GPT-4o-mini"""
    
    if not resume.filename.lower().endswith(('.pdf', '.png', '.jpg', '.jpeg')):
        raise HTTPException(400, "Only PDF or image files allowed")
    
    contents = await resume.read()
    
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(400, "File too large (max 10MB)")
    
    # Check cache
    file_hash = hashlib.sha256(contents).hexdigest()
    query = text("SELECT extracted_data FROM extraction_cache WHERE file_hash = :hash")
    cached = db.execute(query, {"hash": file_hash}).first()
    
    if cached:
        return {
            "success": True,
            "data": json.loads(cached[0]) if cached[0] else {},
            "from_cache": True,
            "message": "Extracted from cache"
        }
    
    # Extract with LLM
    result = extract_resume_data_with_llm(contents)
    
    if result.get("success"):
        # Save to cache
        query = text("INSERT INTO extraction_cache (id, file_hash, extracted_data) VALUES (UUID(), :hash, :data)")
        db.execute(query, {"hash": file_hash, "data": json.dumps(result["data"])})
        db.commit()
        
        return {
            "success": True,
            "data": result["data"],
            "from_cache": False,
            "message": "Resume data extracted successfully"
        }
    else:
        return {
            "success": False,
            "data": result.get("data", {}),
            "error": result.get("error"),
            "message": "Partial extraction completed"
        }


@router.post("/fill-template/{template_id}")
async def fill_template_with_resume(
    template_id: str,
    resume: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Fill template placeholders with extracted resume data"""
    
    # Get template
    query = text("SELECT id, name, elements, placeholders FROM templates WHERE id = :id")
    template = db.execute(query, {"id": template_id}).first()
    
    if not template:
        raise HTTPException(404, "Template not found")
    
    # Extract resume data
    contents = await resume.read()
    result = extract_resume_data_with_llm(contents)
    
    if not result.get("success"):
        raise HTTPException(400, f"Failed to extract resume data: {result.get('error')}")
    
    extracted_data = result["data"]
    template_elements = json.loads(template[2]) if template[2] else []
    
    # Fill placeholders
    filled_elements = fill_placeholders_in_template(template_elements, extracted_data)
    
    return {
        "success": True,
        "elements": filled_elements,
        "extracted_data": extracted_data,
        "placeholders": json.loads(template[3]) if template[3] else [],
        "message": "Template filled successfully"
    }