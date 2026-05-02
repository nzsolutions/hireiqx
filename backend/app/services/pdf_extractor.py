# backend/app/services/pdf_extractor.py
import fitz
from PIL import Image
import io
import re
import json
import os
from collections import Counter
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def analyze_sections_with_ai(text_blocks):
    """Use GPT-4o-mini to analyze and categorize each text block into specific sections"""
    
    if not text_blocks:
        return {}
    
    system_prompt = """You are a resume template analyzer. For each text element, identify what section it belongs to.

Return JSON with element_id as key and one of these values:

SECTION TYPES:
- "name" - Person's name (e.g., "John Doe", "Keyur Sanglikar")
- "title" - Job title or headline (e.g., "Software Engineer", "Full Stack Developer")
- "contact" - Email, phone, address, social links (e.g., "email@example.com", "+91 1234567890")
- "professional_summary" - About me, profile, summary paragraph (long descriptive text)
- "skills_section" - Section header for skills (e.g., "SKILLS", "Technical Skills")
- "skills_content" - Actual skills list (e.g., "Python, Java, React")
- "experience_section" - Section header for work experience (e.g., "WORK EXPERIENCE", "Employment")
- "experience_content" - Job descriptions with company, title, dates
- "education_section" - Section header for education (e.g., "EDUCATION", "Academic Background")
- "education_content" - Degree, institution, year details
- "projects_section" - Section header for projects
- "projects_content" - Project descriptions
- "certifications_section" - Section header for certifications
- "languages_section" - Section header for languages
- "other_header" - Any other section header
- "regular_text" - Regular text that should NOT be a placeholder

IMPORTANT: 
- Section headers (like "SKILLS", "EXPERIENCE", "EDUCATION") should be identified as *_section
- Do NOT convert actual data (company names, dates, descriptions) to placeholders
- Only convert structural elements (headers, labels, empty fields)

Example:
{"text_0": "name", "text_1": "title", "text_2": "contact", "text_3": "professional_summary", "text_4": "skills_section"}

Return ONLY valid JSON, no other text."""
    
    user_prompt = f"""Analyze these text elements from a resume template:

{json.dumps(text_blocks, indent=2)}

For each element, identify the section type using the categories above."""
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        print(f"AI Section Analysis: {json.dumps(result, indent=2)}")
        return result
        
    except Exception as e:
        print(f"AI analysis error: {e}")
        return {}


def extract_design_from_pdf(file_bytes, target_width=794, target_height=1123):
    """Extract template design with AI-powered section detection"""
    
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    page = doc[0]
    
    page_width = page.rect.width
    page_height = page.rect.height
    
    scale_x = target_width / page_width
    scale_y = target_height / page_height
    
    # First pass: collect all text elements for AI analysis
    temp_texts = []
    text_blocks_for_ai = []
    
    text_dict = page.get_text("dict")
    for block_idx, block in enumerate(text_dict.get("blocks", [])):
        if block.get("type") != 0:
            continue
        
        for line in block.get("lines", []):
            for span_idx, span in enumerate(line.get("spans", [])):
                bbox = span.get("bbox")
                if not bbox:
                    continue
                
                raw_text = span.get("text", "").strip()
                if not raw_text:
                    continue
                
                text_id = f"text_{block_idx}_{span_idx}"
                
                temp_texts.append({
                    "id": text_id,
                    "text": raw_text,
                    "bbox": bbox,
                    "font_size": span.get("size", 12),
                    "font": span.get("font", "Arial"),
                    "color": span.get("color", 0),
                    "is_bold": "bold" in span.get("font", "").lower()
                })
                
                text_blocks_for_ai.append({
                    "id": text_id,
                    "text": raw_text[:300]
                })
    
    # Use AI to analyze what each text block represents
    ai_analysis = analyze_sections_with_ai(text_blocks_for_ai)
    
    # Placeholder mapping based on section type
    PLACEHOLDER_MAP = {
        'name': '{{name}}',
        'title': '{{title}}',
        'contact': '{{contact}}',
        'professional_summary': '{{professional_summary}}',
        'skills_section': '{{skills}}',
        'experience_section': '{{experience}}',
        'education_section': '{{education}}',
        'projects_section': '{{projects}}',
        'certifications_section': '{{certifications}}',
        'languages_section': '{{languages}}',
        'other_header': '{{section}}',
    }
    
    # Build final elements
    elements = []
    
    for temp in temp_texts:
        bbox = temp["bbox"]
        
        # Determine content based on AI analysis
        content = temp["text"]
        is_placeholder = False
        placeholder_type = None
        
        ai_result = ai_analysis.get(temp["id"])
        
        if ai_result and ai_result in PLACEHOLDER_MAP:
            content = PLACEHOLDER_MAP[ai_result]
            is_placeholder = True
            placeholder_type = ai_result
            print(f"  → Converting '{temp['text']}' to '{content}'")
        
        # Fallback: keyword matching for common patterns
        if not is_placeholder:
            text_lower = temp["text"].lower()
            
            # Name detection (short text, often at top, no special chars)
            if len(temp["text"]) < 30 and not any(c in temp["text"] for c in ['@', '.com', 'http', '+91', 'linkedin']):
                if any(word in text_lower for word in ['name', 'full name']) or (len(temp["text"].split()) <= 3 and temp["font_size"] > 16):
                    content = "{{name}}"
                    is_placeholder = True
                    print(f"  → Converting '{temp['text']}' to '{{name}}' (fallback)")
            
            # Contact detection (email, phone, address patterns)
            elif '@' in temp["text"] or any(c in temp["text"] for c in ['+91', 'linkedin', 'github', '.com']):
                content = "{{contact}}"
                is_placeholder = True
                print(f"  → Converting '{temp['text']}' to '{{contact}}' (fallback)")
            
            # Section header detection (all caps or short section-like text)
            elif temp["text"].isupper() and len(temp["text"]) < 30:
                if 'skill' in text_lower:
                    content = "{{skills}}"
                elif 'exper' in text_lower or 'work' in text_lower:
                    content = "{{experience}}"
                elif 'educ' in text_lower or 'academic' in text_lower:
                    content = "{{education}}"
                elif 'project' in text_lower:
                    content = "{{projects}}"
                elif 'certif' in text_lower:
                    content = "{{certifications}}"
                elif 'language' in text_lower:
                    content = "{{languages}}"
                else:
                    content = f"{{{{section}}}}"
                is_placeholder = True
                print(f"  → Converting '{temp['text']}' to '{content}' (section header)")
        
        # Get font properties
        font_size = temp["font_size"] * min(scale_x, scale_y)
        is_heading = font_size > 18
        is_subheading = 14 < font_size <= 18
        
        # Get color
        hex_color = f"#{temp['color']:06x}" if isinstance(temp['color'], int) else "#000000"
        
        # Extract font family
        family = re.split(r'[,-]', temp["font"])[0].strip()
        if not family or family.lower() in ["unknown", "default"]:
            family = "Arial"
        
        elements.append({
            "id": None,
            "type": "text",
            "subtype": "heading" if is_heading else ("subheading" if is_subheading else "paragraph"),
            "x": round(bbox[0] * scale_x, 1),
            "y": round(bbox[1] * scale_y, 1),
            "width": round((bbox[2] - bbox[0]) * scale_x + 8, 1),
            "height": round((bbox[3] - bbox[1]) * scale_y + 8, 1),
            "content": content,
            "original_text": temp["text"] if not is_placeholder else None,
            "isPlaceholder": is_placeholder,
            "placeholder_type": placeholder_type,
            "fontFamily": family,
            "fontSize": round(font_size, 1),
            "fontWeight": "700" if temp.get("is_bold") or is_heading else "400",
            "fontStyle": "normal",
            "textDecoration": "none",
            "fontColor": hex_color,
            "textAlign": "left",
            "verticalAlign": "flex-start",
            "lineHeight": 1.2,
            "letterSpacing": 0,
            "backgroundColor": "transparent",
            "borderWidth": 0,
            "borderStyle": "solid",
            "borderColor": "#cccccc",
            "borderRadius": 0,
            "borderPosition": "all",
            "opacity": 1,
            "zIndex": 2,
            "visible": True,
            "locked": False,
            "isEditable": True,
            "paddingTop": 0,
            "paddingRight": 0,
            "paddingBottom": 0,
            "paddingLeft": 0,
            "shadowX": 0,
            "shadowY": 0,
            "shadowBlur": 0,
            "shadowColor": "rgba(0,0,0,0.2)",
            "rotation": 0,
            "name": (content if is_placeholder else temp["text"])[:30],
        })
    
    # Extract shapes (rectangles, lines)
    drawings = page.get_drawings()
    for draw in drawings:
        rect = draw.get("rect")
        if not rect:
            continue
        
        x0, y0, x1, y1 = rect
        w = (x1 - x0) * scale_x
        h = (y1 - y0) * scale_y
        
        if w < 2 or h < 2:
            continue
        
        fill = draw.get("fill")
        fill_color = "#ffffff"
        if fill and len(fill) >= 3:
            fill_color = f"#{int(fill[0]*255):02x}{int(fill[1]*255):02x}{int(fill[2]*255):02x}"
        
        stroke = draw.get("color")
        stroke_color = "transparent"
        if stroke and len(stroke) >= 3:
            stroke_color = f"#{int(stroke[0]*255):02x}{int(stroke[1]*255):02x}{int(stroke[2]*255):02x}"
        
        stroke_width = draw.get("width", 0) or 0
        is_line = (h < 5 and w > 10) or (w < 5 and h > 10)
        
        elements.append({
            "id": None,
            "type": "line" if is_line else "shape",
            "subtype": "rectangle",
            "x": round(x0 * scale_x, 1),
            "y": round(y0 * scale_y, 1),
            "width": round(max(2, w), 1),
            "height": round(max(2, h), 1),
            "fillColor": fill_color if not is_line else "transparent",
            "strokeColor": stroke_color,
            "strokeWidth": round(max(0.5, stroke_width * min(scale_x, scale_y)), 1),
            "borderRadius": 0,
            "opacity": draw.get("fill_opacity", 1) or 1,
            "zIndex": 1,
            "visible": True,
            "locked": False,
            "isEditable": True,
            "name": "Divider" if is_line else "Rectangle",
            "borderWidth": 0,
            "borderStyle": "solid",
            "borderColor": "#cccccc",
        })
    
    # Extract images
    try:
        image_list = page.get_images(full=True)
        for img_index, img_info in enumerate(image_list):
            xref = img_info[0]
            rects = page.get_image_rects(xref)
            if not rects:
                continue
            rect = rects[0]
            x0, y0, x1, y1 = rect
            w = (x1 - x0) * scale_x
            h = (y1 - y0) * scale_y
            
            if w < 5 or h < 5:
                continue
            
            is_profile = (80 < w < 180 and 80 < h < 180) or (w > 50 and h > 50)
            
            try:
                doc_img = page.parent
                base_image = doc_img.extract_image(xref)
                img_bytes = base_image["image"]
                ext = base_image.get("ext", "png")
                import base64
                b64 = base64.b64encode(img_bytes).decode()
                img_src = f"data:image/{ext};base64,{b64}"
            except Exception:
                img_src = None
            
            elements.append({
                "id": None,
                "type": "image",
                "x": round(x0 * scale_x, 1),
                "y": round(y0 * scale_y, 1),
                "width": round(w, 1),
                "height": round(h, 1),
                "imageSrc": img_src,
                "isPlaceholder": img_src is None,
                "isProfilePhoto": is_profile,
                "borderRadius": 50 if is_profile else 0,
                "opacity": 1,
                "zIndex": 1,
                "visible": True,
                "locked": False,
                "isEditable": True,
                "name": "Profile Photo" if is_profile else f"Image {img_index + 1}",
                "borderWidth": 0,
                "borderStyle": "solid",
                "borderColor": "#cccccc",
                "rotation": 0,
                "shadowX": 0, "shadowY": 0, "shadowBlur": 0,
                "shadowColor": "rgba(0,0,0,0.2)",
            })
    except Exception as e:
        print(f"Image extraction warning: {e}")
    
    # Extract background color
    try:
        pix = page.get_pixmap(dpi=72)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        img_small = img.resize((10, 10))
        pixels = list(img_small.getdata())
        most_common = Counter(pixels).most_common(1)[0][0]
        bg_color = f"#{most_common[0]:02x}{most_common[1]:02x}{most_common[2]:02x}"
    except Exception:
        bg_color = "#ffffff"
    
    doc.close()
    
    # Collect all unique placeholders
    placeholders_found = []
    for el in elements:
        if el.get("isPlaceholder") and el.get("content", "").startswith('{{'):
            placeholders_found.append(el.get("content"))
    placeholders_found = list(set(placeholders_found))
    
    print(f"\n✅ Extracted {len(elements)} elements")
    print(f"📋 Unique Placeholders: {placeholders_found}")
    
    return {
        "elements": elements,
        "canvasSize": {"width": target_width, "height": target_height},
        "background": {"color": bg_color, "image": None},
        "placeholders": placeholders_found,
        "elementCount": len(elements),
        "message": f"Extracted {len(placeholders_found)} placeholders: {', '.join(placeholders_found)}"
    }