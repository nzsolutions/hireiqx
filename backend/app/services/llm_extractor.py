# backend/app/services/llm_extractor.py
import fitz
import json
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_resume_data_with_llm(file_bytes):
    """Extract structured resume data using GPT-4o-mini"""
    
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()
    
    text = text[:15000]
    
    system_prompt = """You are a resume parsing expert. Extract ALL information into this exact JSON structure:

{
    "personal": {
        "name": "Full name",
        "title": "Current job title or headline",
        "email": "Email address",
        "phone": "Phone number",
        "location": "City, State",
        "linkedin": "LinkedIn URL if present",
        "github": "GitHub URL if present",
        "portfolio": "Portfolio URL if present"
    },
    "summary": "Professional summary paragraph",
    "skills": ["Skill 1", "Skill 2", "Skill 3"],
    "experience": [
        {
            "company": "Company name",
            "title": "Job title",
            "location": "Company location",
            "startDate": "MM/YYYY",
            "endDate": "MM/YYYY or Present",
            "description": "Responsibilities and achievements"
        }
    ],
    "education": [
        {
            "institution": "School/University name",
            "degree": "Degree type",
            "field": "Field of study",
            "startDate": "MM/YYYY",
            "endDate": "MM/YYYY",
            "gpa": "GPA if available"
        }
    ],
    "certifications": ["Certification 1", "Certification 2"],
    "languages": ["Language 1 (Level)", "Language 2 (Level)"],
    "projects": [
        {
            "name": "Project name",
            "description": "Project description",
            "technologies": ["Tech 1", "Tech 2"]
        }
    ]
}

If information is missing, use null or empty arrays. Return ONLY valid JSON, no other text."""
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Extract all resume data from this text:\n\n{text}"}
            ],
            temperature=0.1,
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        return {"success": True, "data": result}
        
    except Exception as e:
        print(f"LLM error: {e}")
        return {"success": False, "data": {}, "error": str(e)}


def fill_placeholders_in_template(template_elements, extracted_data):
    """Fill template placeholders with extracted resume data"""
    
    placeholder_map = {
        '{{name}}': extracted_data.get('personal', {}).get('name', ''),
        '{{title}}': extracted_data.get('personal', {}).get('title', ''),
        '{{email}}': extracted_data.get('personal', {}).get('email', ''),
        '{{phone}}': extracted_data.get('personal', {}).get('phone', ''),
        '{{location}}': extracted_data.get('personal', {}).get('location', ''),
        '{{linkedin}}': extracted_data.get('personal', {}).get('linkedin', ''),
        '{{github}}': extracted_data.get('personal', {}).get('github', ''),
        '{{portfolio}}': extracted_data.get('personal', {}).get('portfolio', ''),
        '{{summary}}': extracted_data.get('summary', ''),
        '{{skills}}': ', '.join(extracted_data.get('skills', [])),
        '{{certifications}}': '\n'.join(extracted_data.get('certifications', [])),
        '{{languages}}': '\n'.join(extracted_data.get('languages', [])),
    }
    
    # Format experience
    if extracted_data.get('experience'):
        exp_text = ''
        for exp in extracted_data['experience']:
            exp_text += f"{exp.get('company', '')} — {exp.get('title', '')}\n"
            exp_text += f"{exp.get('startDate', '')} – {exp.get('endDate', 'Present')}\n"
            exp_text += f"{exp.get('description', '')}\n\n"
        placeholder_map['{{experience}}'] = exp_text
    
    # Format education
    if extracted_data.get('education'):
        edu_text = ''
        for edu in extracted_data['education']:
            edu_text += f"{edu.get('institution', '')} — {edu.get('degree', '')}\n"
            edu_text += f"{edu.get('field', '')}\n"
            edu_text += f"{edu.get('startDate', '')} – {edu.get('endDate', '')}\n\n"
        placeholder_map['{{education}}'] = edu_text
    
    # Format projects
    if extracted_data.get('projects'):
        proj_text = ''
        for proj in extracted_data['projects']:
            proj_text += f"{proj.get('name', '')}\n"
            proj_text += f"{proj.get('description', '')}\n"
            proj_text += f"Technologies: {', '.join(proj.get('technologies', []))}\n\n"
        placeholder_map['{{projects}}'] = proj_text
    
    # Fill placeholders
    filled_elements = []
    for el in template_elements:
        if el.get('type') == 'text' and el.get('content'):
            content = el['content']
            changed = False
            for placeholder, value in placeholder_map.items():
                if placeholder in content and value:
                    content = content.replace(placeholder, str(value))
                    changed = True
            if changed:
                el = {**el, 'content': content}
        filled_elements.append(el)
    
    return filled_elements


# Alias for backward compatibility
fill_placeholders = fill_placeholders_in_template