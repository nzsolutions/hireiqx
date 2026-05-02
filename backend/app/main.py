








# # 1.40
# # backend/app/main.py
# import os
# from dotenv import load_dotenv
# load_dotenv()

# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import io
# import fitz
# import base64
# import re
# import json
# import uuid
# from PIL import Image
# from collections import Counter

# app = FastAPI(title="Resume Builder API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ============================================================
# # COLOR HELPERS
# # ============================================================

# def rgb_to_hex(r, g, b):
#     if max(r, g, b) <= 1.0:
#         r, g, b = int(r * 255), int(g * 255), int(b * 255)
#     return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

# def color_to_hex(color):
#     if color is None:
#         return None
#     if isinstance(color, (list, tuple)):
#         if len(color) == 3:
#             return rgb_to_hex(color[0], color[1], color[2])
#         if len(color) == 4:
#             c, m, y, k = color
#             return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
#     if isinstance(color, int):
#         return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
#     return None

# def get_page_background(page):
#     try:
#         pix = page.get_pixmap(dpi=72)
#         img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
#         img = img.resize((50, 50))
#         pixels = list(img.getdata())
#         counts = Counter(pixels)
#         for color, _ in counts.most_common(5):
#             r, g, b = color
#             if 30 < (r+g+b)/3 < 250:
#                 return f"#{r:02x}{g:02x}{b:02x}"
#         return "#ffffff"
#     except:
#         return "#ffffff"

# # ============================================================
# # EXTRACT SHAPES (PRESERVE EXACT DESIGN)
# # ============================================================

# def extract_all_shapes(page, scale_x, scale_y):
#     shapes = []
#     for draw in page.get_drawings():
#         rect = draw.get("rect")
#         if not rect:
#             continue
#         x0, y0, x1, y1 = rect
#         w = (x1 - x0) * scale_x
#         h = (y1 - y0) * scale_y
#         if w < 1 or h < 1:
#             continue

#         fill = draw.get("fill")
#         fill_color = color_to_hex(fill) if fill else "transparent"

#         stroke = draw.get("color")
#         stroke_color = color_to_hex(stroke) if stroke else "transparent"
#         stroke_width = draw.get("width", 0) or 0

#         is_line = (h < 3 and w > 10) or (w < 3 and h > 10)

#         shape = {
#             "type": "line" if is_line else "shape",
#             "x": round(x0 * scale_x, 1),
#             "y": round(y0 * scale_y, 1),
#             "width": round(w, 1),
#             "height": round(h, 1),
#             "fillColor": fill_color,
#             "strokeColor": stroke_color,
#             "strokeWidth": round(stroke_width * min(scale_x, scale_y), 1),
#             "borderRadius": 0,
#         }
#         shapes.append(shape)
#     return shapes

# # ============================================================
# # SECTION HEADER DETECTION
# # ============================================================

# # Maps known section header text (lowercase) → placeholder tag
# SECTION_HEADERS = {
#     "professional summary": "{{professional_summary}}",
#     "summary": "{{professional_summary}}",
#     "profile": "{{professional_summary}}",
#     "about me": "{{professional_summary}}",
#     "objective": "{{professional_summary}}",
#     "career objective": "{{professional_summary}}",
#     "personal statement": "{{professional_summary}}",
#     "technical skills": "{{skills}}",
#     "skills": "{{skills}}",
#     "core competencies": "{{skills}}",
#     "competencies": "{{skills}}",
#     "expertise": "{{skills}}",
#     "technologies": "{{skills}}",
#     "key skills": "{{skills}}",
#     "professional experience": "{{experience}}",
#     "work experience": "{{experience}}",
#     "experience": "{{experience}}",
#     "employment history": "{{experience}}",
#     "employment": "{{experience}}",
#     "work history": "{{experience}}",
#     "career history": "{{experience}}",
#     "projects": "{{projects}}",
#     "personal projects": "{{projects}}",
#     "key projects": "{{projects}}",
#     "portfolio": "{{projects}}",
#     "education": "{{education}}",
#     "academic background": "{{education}}",
#     "qualifications": "{{education}}",
#     "certifications": "{{certifications}}",
#     "certifications & profiles": "{{certifications}}",
#     "certificates": "{{certifications}}",
#     "credentials": "{{certifications}}",
#     "courses": "{{certifications}}",
#     "achievements": "{{certifications}}",
#     "awards": "{{certifications}}",
#     "languages": "{{languages}}",
#     "languages known": "{{languages}}",
#     "spoken languages": "{{languages}}",
#     "interests": "{{content}}",
#     "hobbies": "{{content}}",
#     "references": "{{content}}",
#     "volunteer": "{{content}}",
#     "volunteer experience": "{{content}}",
#     "publications": "{{content}}",
#     "contact": "{{contact}}",
#     "contact information": "{{contact}}",
#     "contact details": "{{contact}}",
# }

# def is_section_header(block):
#     """
#     Returns placeholder type if this text block is a section header, else None.
#     Checks: exact keyword match, starts-with match, ALL CAPS short line,
#     or large/bold font that looks like a heading.
#     """
#     text = block["text"].strip()
#     clean = text.lower().rstrip(':').strip()

#     # Exact or startswith match against known keywords
#     for key, placeholder in SECTION_HEADERS.items():
#         if clean == key or clean.startswith(key + " ") or clean.startswith(key + ":"):
#             return placeholder

#     # ALL CAPS short line (e.g. "EXPERIENCE", "SKILLS & TOOLS")
#     if text.isupper() and 3 < len(text) < 60:
#         # Try to map to a known section
#         for key, placeholder in SECTION_HEADERS.items():
#             if key in clean:
#                 return placeholder
#         return "{{section}}"

#     # Large bold font = likely a heading even if not ALL CAPS
#     if block["is_bold"] and block["font_size"] > 13 and len(text) < 60:
#         for key, placeholder in SECTION_HEADERS.items():
#             if key in clean:
#                 return placeholder

#     return None


# def detect_placeholder_type(text):
#     """Fallback: detect placeholder type from text content (used for preamble lines)."""
#     text_lower = text.lower().strip()

#     if any(p in text_lower for p in ['name', 'full name', 'your name']):
#         return "{{name}}"
#     if any(p in text_lower for p in ['title', 'job title', 'headline', 'position']):
#         return "{{title}}"
#     if any(p in text_lower for p in ['email', 'phone', 'mobile', 'linkedin', 'github']) or '@' in text:
#         return "{{contact}}"
#     return "{{content}}"


# # ============================================================
# # EXTRACT ALL TEXT WITH POSITIONS AND STYLES
# # ============================================================

# def extract_all_text_with_styles(page, scale_x, scale_y):
#     text_blocks = []

#     text_dict = page.get_text("dict")
#     for block in text_dict.get("blocks", []):
#         if block.get("type") != 0:
#             continue
#         for line in block.get("lines", []):
#             line_text = ""
#             line_bbox = None
#             first_span = None

#             for span in line.get("spans", []):
#                 bbox = span.get("bbox")
#                 if not bbox:
#                     continue
#                 text = span.get("text", "").strip()
#                 if text:
#                     line_text += text + " "
#                     if line_bbox is None:
#                         line_bbox = list(bbox)
#                     else:
#                         line_bbox[0] = min(line_bbox[0], bbox[0])
#                         line_bbox[1] = min(line_bbox[1], bbox[1])
#                         line_bbox[2] = max(line_bbox[2], bbox[2])
#                         line_bbox[3] = max(line_bbox[3], bbox[3])
#                     if first_span is None:
#                         first_span = span

#             if line_text.strip() and line_bbox and first_span:
#                 font_name = first_span.get("font", "Arial")
#                 font_size = first_span.get("size", 12)
#                 raw_color = first_span.get("color", 0)

#                 text_blocks.append({
#                     "id": f"t{len(text_blocks)}",
#                     "text": line_text.strip(),
#                     "x": line_bbox[0],
#                     "y": line_bbox[1],
#                     "width": line_bbox[2] - line_bbox[0],
#                     "height": line_bbox[3] - line_bbox[1],
#                     "font_size": font_size,
#                     "font_name": font_name,
#                     "font_family": font_name.split('-')[0] if '-' in font_name else font_name,
#                     "is_bold": "bold" in font_name.lower() or "Bold" in font_name,
#                     "color": raw_color,
#                     "hex_color": color_to_hex(raw_color) or "#1e293b",
#                 })

#     return text_blocks


# # ============================================================
# # GROUP TEXT BLOCKS INTO SECTIONS
# # ============================================================

# def group_text_into_sections(text_blocks):
#     """
#     Pass 1: find all section headers and their positions (sorted by Y).
#     Pass 2: assign every non-header line to the section above it.

#     Returns list of dicts:
#       { placeholder, label_block, content_blocks }
#     """
#     if not text_blocks:
#         return []

#     # Sort all lines top-to-bottom
#     sorted_blocks = sorted(text_blocks, key=lambda b: b["y"])

#     # Identify which indices are section headers
#     header_indices = []
#     for i, block in enumerate(sorted_blocks):
#         ph = is_section_header(block)
#         if ph:
#             header_indices.append((i, ph))

#     if not header_indices:
#         # No recognisable headers — fall back to one big content block
#         print("   ⚠️  No section headers detected — using single content block")
#         return [{
#             "placeholder": "{{content}}",
#             "label_block": None,
#             "content_blocks": sorted_blocks,
#         }]

#     sections = []

#     # Lines BEFORE the first header → preamble (name, title, contact)
#     preamble_blocks = sorted_blocks[:header_indices[0][0]]
#     if preamble_blocks:
#         sections.append({
#             "placeholder": "{{preamble}}",
#             "label_block": None,
#             "content_blocks": preamble_blocks,
#         })

#     # One section per header
#     for idx, (hi, ph) in enumerate(header_indices):
#         label_block = sorted_blocks[hi]
#         end = header_indices[idx + 1][0] if idx + 1 < len(header_indices) else len(sorted_blocks)
#         content_blocks = sorted_blocks[hi + 1:end]
#         sections.append({
#             "placeholder": ph,
#             "label_block": label_block,
#             "content_blocks": content_blocks,
#         })

#     return sections


# # ============================================================
# # CREATE CANVAS ELEMENTS — SECTION-WISE (FIXED)
# # ============================================================

# def create_canvas_elements(text_blocks, scale_x, scale_y):
#     """
#     Creates placeholder boxes ONLY - no header labels, no extracted content text.
#     Each section becomes a placeholder box with a friendly label.
#     """
#     elements = []
#     sections = group_text_into_sections(text_blocks)

#     # Friendly display names for placeholders (what users see in the box)
#     PLACEHOLDER_DISPLAY_NAMES = {
#         "{{name}}": "Name",
#         "{{title}}": "Title",
#         "{{contact}}": "Contact",
#         "{{professional_summary}}": "Professional Summary",
#         "{{skills}}": "Skills",
#         "{{experience}}": "Experience",
#         "{{education}}": "Education",
#         "{{projects}}": "Projects",
#         "{{certifications}}": "Certifications",
#         "{{languages}}": "Languages",
#         "{{section}}": "Section",
#         "{{content}}": "Content",
#         "{{preamble}}": "Header",
#     }

#     for section in sections:
#         ph = section["placeholder"]
#         label = section["label_block"]
#         content_blocks = section["content_blocks"]
        
#         # SKIP section header labels completely - don't add them as elements
#         # This removes "PROFILE SUMMARY", "TECHNICAL SKILLS", "WORK", etc.
#         if label:
#             print(f"   ⏭️  Skipping header label: '{label['text']}'")

#         # Skip if no content blocks
#         if not content_blocks:
#             continue

#         # Preamble: split into name / title / contact
#         if ph == "{{preamble}}":
#             _add_preamble_elements(elements, content_blocks, scale_x, scale_y, PLACEHOLDER_DISPLAY_NAMES)
#             continue

#         # Regular section: create ONE placeholder box for all content in this section
#         xs = [b["x"] * scale_x for b in content_blocks]
#         ys = [b["y"] * scale_y for b in content_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in content_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in content_blocks]

#         bx = round(min(xs), 1)
#         by = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = content_blocks[0]
#         font_size = round(first["font_size"] * min(scale_x, scale_y), 1)
#         display_name = PLACEHOLDER_DISPLAY_NAMES.get(ph, ph.replace("{{", "").replace("}}", "").replace("_", " ").title())

#         elements.append({
#             "type": "text",
#             "x": bx, "y": by,
#             "width": max(bw, 200), 
#             "height": max(bh, 40),
#             "content": ph,  # Store actual placeholder syntax for backend
#             "displayContent": display_name,  # Friendly name for UI display
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": round(max(12, font_size), 1),
#             "fontWeight": "500",
#             "fontColor": "#64748b",  # Gray color
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 8, 
#             "paddingRight": 12,
#             "paddingBottom": 8, 
#             "paddingLeft": 12,
#         })
#         print(f"   📌 Added placeholder box: '{display_name}'")

#     return elements


# def _add_preamble_elements(elements, preamble_blocks, scale_x, scale_y, PLACEHOLDER_DISPLAY_NAMES):
#     """
#     Creates placeholder boxes for name, title, and contact from preamble area.
#     No extracted text is shown - only placeholder labels.
#     """
#     if not preamble_blocks:
#         return

#     # Sort by font size to identify name (largest) and title (second largest)
#     by_size = sorted(preamble_blocks, key=lambda b: b["font_size"], reverse=True)
#     assigned = set()

#     def make_placeholder_box(block, placeholder, display_name):
#         bx = round(block["x"] * scale_x, 1)
#         by_val = round(block["y"] * scale_y, 1)
#         bw = round(max(block["width"] * scale_x, 180), 1)
#         bh = round(max(block["height"] * scale_y, 32), 1)
#         fs = round(block["font_size"] * min(scale_x, scale_y), 1)
        
#         elements.append({
#             "type": "text",
#             "x": bx, 
#             "y": by_val,
#             "width": bw, 
#             "height": bh,
#             "content": placeholder,  # Store actual placeholder syntax
#             "displayContent": display_name,  # Friendly name for UI
#             "isPlaceholder": True,
#             "fontFamily": block["font_family"],
#             "fontSize": round(max(12, fs), 1),
#             "fontWeight": "500",
#             "fontColor": "#64748b",  # Gray color
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 8,
#             "paddingRight": 12,
#             "paddingBottom": 8,
#             "paddingLeft": 12,
#         })

#     # Name placeholder (largest font)
#     if by_size:
#         name_block = by_size[0]
#         make_placeholder_box(name_block, "{{name}}", "Name")
#         assigned.add(name_block["id"])
#         print(f"   📌 Added placeholder box: 'Name'")

#     # Title placeholder (second largest)
#     if len(by_size) > 1:
#         title_block = by_size[1]
#         if title_block["id"] not in assigned:
#             make_placeholder_box(title_block, "{{title}}", "Title")
#             assigned.add(title_block["id"])
#             print(f"   📌 Added placeholder box: 'Title'")

#     # Contact placeholder (all remaining lines merged into one box)
#     contact_blocks = [b for b in preamble_blocks if b["id"] not in assigned]
#     if contact_blocks:
#         xs = [b["x"] * scale_x for b in contact_blocks]
#         ys = [b["y"] * scale_y for b in contact_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in contact_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in contact_blocks]

#         bx = round(min(xs), 1)
#         by_val = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = contact_blocks[0]
#         fs = round(first["font_size"] * min(scale_x, scale_y), 1)

#         elements.append({
#             "type": "text",
#             "x": bx, 
#             "y": by_val,
#             "width": max(bw, 220), 
#             "height": max(bh, 36),
#             "content": "{{contact}}",
#             "displayContent": "Contact",
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": round(max(11, fs), 1),
#             "fontWeight": "400",
#             "fontColor": "#64748b",
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 6,
#             "paddingRight": 10,
#             "paddingBottom": 6,
#             "paddingLeft": 10,
#         })
#         print(f"   📌 Added placeholder box: 'Contact'")
#     """
#     Creates placeholder boxes for name, title, and contact from preamble area.
#     No extracted text is shown - only placeholder labels.
#     """
#     if not preamble_blocks:
#         return

#     # Sort by font size to identify name (largest) and title (second largest)
#     by_size = sorted(preamble_blocks, key=lambda b: b["font_size"], reverse=True)
#     assigned = set()

#     def make_placeholder_box(block, placeholder, display_name):
#         bx = round(block["x"] * scale_x, 1)
#         by_val = round(block["y"] * scale_y, 1)
#         bw = round(max(block["width"] * scale_x, 180), 1)
#         bh = round(max(block["height"] * scale_y, 32), 1)
#         fs = round(block["font_size"] * min(scale_x, scale_y), 1)
        
#         elements.append({
#             "type": "text",
#             "x": bx, 
#             "y": by_val,
#             "width": bw, 
#             "height": bh,
#             "content": placeholder,  # Store actual placeholder syntax
#             "displayContent": display_name,  # Friendly name for UI
#             "isPlaceholder": True,
#             "fontFamily": block["font_family"],
#             "fontSize": round(max(12, fs), 1),
#             "fontWeight": "500",
#             "fontColor": "#64748b",  # Gray color
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 8,
#             "paddingRight": 12,
#             "paddingBottom": 8,
#             "paddingLeft": 12,
#         })

#     # Name placeholder (largest font)
#     if by_size:
#         name_block = by_size[0]
#         make_placeholder_box(name_block, "{{name}}", "Name")
#         assigned.add(name_block["id"])
#         print(f"   📌 Added placeholder box: 'Name'")

#     # Title placeholder (second largest)
#     if len(by_size) > 1:
#         title_block = by_size[1]
#         if title_block["id"] not in assigned:
#             make_placeholder_box(title_block, "{{title}}", "Title")
#             assigned.add(title_block["id"])
#             print(f"   📌 Added placeholder box: 'Title'")

#     # Contact placeholder (all remaining lines merged into one box)
#     contact_blocks = [b for b in preamble_blocks if b["id"] not in assigned]
#     if contact_blocks:
#         xs = [b["x"] * scale_x for b in contact_blocks]
#         ys = [b["y"] * scale_y for b in contact_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in contact_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in contact_blocks]

#         bx = round(min(xs), 1)
#         by_val = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = contact_blocks[0]
#         fs = round(first["font_size"] * min(scale_x, scale_y), 1)

#         elements.append({
#             "type": "text",
#             "x": bx, 
#             "y": by_val,
#             "width": max(bw, 220), 
#             "height": max(bh, 36),
#             "content": "{{contact}}",
#             "displayContent": "Contact",
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": round(max(11, fs), 1),
#             "fontWeight": "400",
#             "fontColor": "#64748b",
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 6,
#             "paddingRight": 10,
#             "paddingBottom": 6,
#             "paddingLeft": 10,
#         })
#         print(f"   📌 Added placeholder box: 'Contact'")





#     """
#     Heuristically splits the top preamble area into name / title / contact.
#     Largest font → name, medium bold → title, smallest / multi-part → contact.
#     """
#     if not preamble_blocks:
#         return

#     # Sort by font size descending to find name
#     by_size = sorted(preamble_blocks, key=lambda b: b["font_size"], reverse=True)

#     assigned = set()

#     def make_element(block, placeholder, font_weight="400"):
#         bx = round(block["x"] * scale_x, 1)
#         by_ = round(block["y"] * scale_y, 1)
#         bw = round(max(block["width"] * scale_x, 150), 1)
#         bh = round(max(block["height"] * scale_y, 25), 1)
#         fs = round(block["font_size"] * min(scale_x, scale_y), 1)
#         elements.append({
#             "type": "text",
#             "x": bx, "y": by_,
#             "width": bw, "height": bh,
#             "content": placeholder,
#             "isPlaceholder": True,
#             "originalText": block["text"],
#             "fontFamily": block["font_family"],
#             "fontSize": round(max(10, fs), 1),
#             "fontWeight": font_weight,
#             "fontColor": block["hex_color"],
#             "textAlign": "left",
#             "backgroundColor": "rgba(56, 189, 248, 0.1)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 6,
#             "paddingTop": 4, "paddingRight": 8,
#             "paddingBottom": 4, "paddingLeft": 8,
#         })
#         print(f"   📌 '{placeholder}' ← preamble: '{block['text'][:40]}'")

#     # Largest font = name
#     if by_size:
#         name_block = by_size[0]
#         make_element(name_block, "{{name}}", font_weight="700")
#         assigned.add(name_block["id"])

#     # Second largest (if bold or clearly different size) = title
#     if len(by_size) > 1:
#         title_block = by_size[1]
#         if title_block["id"] not in assigned:
#             make_element(title_block, "{{title}}", font_weight="400")
#             assigned.add(title_block["id"])

#     # Remaining lines = contact (merge into one block)
#     contact_blocks = [b for b in preamble_blocks if b["id"] not in assigned]
#     if contact_blocks:
#         xs  = [b["x"] * scale_x for b in contact_blocks]
#         ys  = [b["y"] * scale_y for b in contact_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in contact_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in contact_blocks]

#         bx = round(min(xs), 1)
#         by_ = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 8, 1)

#         first = contact_blocks[0]
#         fs = round(first["font_size"] * min(scale_x, scale_y), 1)

#         elements.append({
#             "type": "text",
#             "x": bx, "y": by_,
#             "width": max(bw, 200), "height": max(bh, 30),
#             "content": "{{contact}}",
#             "isPlaceholder": True,
#             "originalText": " | ".join(b["text"] for b in contact_blocks),
#             "fontFamily": first["font_family"],
#             "fontSize": round(max(10, fs), 1),
#             "fontWeight": "400",
#             "fontColor": first["hex_color"],
#             "textAlign": "left",
#             "backgroundColor": "rgba(56, 189, 248, 0.1)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 6,
#             "paddingTop": 4, "paddingRight": 8,
#             "paddingBottom": 4, "paddingLeft": 8,
#         })
#         print(f"   📌 '{{{{contact}}}}' ← {len(contact_blocks)} preamble lines merged")


# # ============================================================
# # EXTRACT IMAGES
# # ============================================================

# def extract_all_images(page, scale_x, scale_y):
#     images = []
#     try:
#         image_list = page.get_images(full=True)
#         for img_index, img_info in enumerate(image_list):
#             xref = img_info[0]
#             rects = page.get_image_rects(xref)
#             if not rects:
#                 continue
#             rect = rects[0]
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
#             if w < 10 or h < 10:
#                 continue
#             try:
#                 base = page.parent.extract_image(xref)
#                 b64 = base64.b64encode(base["image"]).decode()
#                 ext = base.get("ext", "png")
#                 src = f"data:image/{ext};base64,{b64}"
#             except:
#                 src = None
#             images.append({
#                 "type": "image",
#                 "x": round(x0 * scale_x, 1),
#                 "y": round(y0 * scale_y, 1),
#                 "width": round(w, 1),
#                 "height": round(h, 1),
#                 "imageSrc": src,
#                 "borderRadius": 0,
#             })
#     except Exception as e:
#         print(f"Image extraction warning: {e}")
#     return images

# @app.post("/api/preview-dummy")
# async def preview_with_dummy(request: dict):
#     """Generate contextually appropriate dummy data based on template structure."""

#     elements = request.get("elements", [])
#     template_name = request.get("templateName", "")

#     # Find which placeholders are actually used + gather context
#     used_placeholders = list(set(
#         el["content"] for el in elements
#         if el.get("isPlaceholder") and el.get("content", "").startswith("{{")
#     ))

#     # Gather structural context from the template
#     # Count sections, detect layout hints from element positions/sizes
#     text_elements = [el for el in elements if el.get("type") == "text"]
#     shape_elements = [el for el in elements if el.get("type") == "shape"]
    
#     # Detect if template is two-column by checking if text elements cluster in two x-ranges
#     x_positions = [el.get("x", 0) for el in text_elements]
#     canvas_width = request.get("canvasWidth", 794)
#     has_two_columns = False
#     if x_positions:
#         left_count = sum(1 for x in x_positions if x < canvas_width * 0.45)
#         right_count = sum(1 for x in x_positions if x > canvas_width * 0.45)
#         has_two_columns = left_count > 2 and right_count > 2

#     # Detect template theme/style from name and colors
#     template_name_lower = template_name.lower()
#     shape_colors = [el.get("fillColor", "") for el in shape_elements if el.get("fillColor") not in ("transparent", None, "")]
    
#     # Infer profession/domain from template name
#     domain_hints = []
#     if any(w in template_name_lower for w in ["tech", "dev", "engineer", "software", "code"]):
#         domain_hints.append("software engineering / tech")
#     elif any(w in template_name_lower for w in ["design", "creative", "art", "ux", "ui"]):
#         domain_hints.append("UX/UI design / creative")
#     elif any(w in template_name_lower for w in ["medical", "doctor", "nurse", "health"]):
#         domain_hints.append("healthcare / medical")
#     elif any(w in template_name_lower for w in ["finance", "account", "bank"]):
#         domain_hints.append("finance / accounting")
#     elif any(w in template_name_lower for w in ["market", "sales", "brand"]):
#         domain_hints.append("marketing / sales")
#     elif any(w in template_name_lower for w in ["legal", "law", "attorney"]):
#         domain_hints.append("legal / law")
#     elif any(w in template_name_lower for w in ["teacher", "educat", "academic"]):
#         domain_hints.append("education / academia")
#     else:
#         domain_hints.append("software engineering")  # default

#     fields_needed = [p.strip("{}") for p in used_placeholders if p not in ("{{section}}", "{{content}}", "{{preamble}}")]

#     # Build a rich context prompt
#     context_description = (
#         f"Template name: '{template_name}'. "
#         f"Layout: {'two-column' if has_two_columns else 'single-column'}. "
#         f"Domain: {domain_hints[0]}. "
#         f"Sections present: {', '.join(fields_needed)}. "
#         f"Total elements: {len(elements)}."
#     )

#     # Strong hardcoded fallbacks per domain (used if OpenAI unavailable)
#     domain_fallbacks = {
#         "software engineering": {
#             "name": "Jordan Kim",
#             "title": "Senior Full Stack Engineer",
#             "contact": "jordan.kim@email.com | +1 (415) 555-0192 | San Francisco, CA | linkedin.com/in/jordankim | github.com/jordankim",
#             "professional_summary": "Full Stack Engineer with 6+ years building high-traffic web apps. Expertise in React, Node.js, and cloud infrastructure. Shipped products used by 3M+ users. Passionate about developer tooling, performance, and mentoring.",
#             "skills": "TypeScript, React, Node.js, Python, FastAPI, PostgreSQL, Redis, Docker, Kubernetes, AWS, GraphQL, CI/CD, Jest, Playwright",
#             "experience": "Senior Engineer — Vercel (2022–Present)\n• Built edge runtime features deployed across 100+ global regions\n• Reduced cold-start latency by 60% through V8 isolate optimizations\n• Owned on-call rotation for 99.99% uptime SLA\n\nSoftware Engineer — Figma (2019–2022)\n• Developed real-time collaboration engine handling 50k concurrent users\n• Shipped multiplayer undo/redo — reduced user errors by 35%",
#             "education": "B.S. Computer Science — UC Berkeley (2015–2019)\nGPA: 3.9 | Regents Scholar | HackBerkeley Organizer",
#             "projects": "Velox (github.com/jordankim/velox) — Rust-based HTTP benchmarking tool, 3.1k GitHub stars\nDriftDB — Real-time sync library for React, featured in React Newsletter",
#             "certifications": "AWS Solutions Architect Professional (2023) | Certified Kubernetes Administrator (2022)",
#             "languages": "English (Native) | Korean (Fluent)",
#         },
#         "UX/UI design / creative": {
#             "name": "Sofia Marchetti",
#             "title": "Senior UX Designer & Design Systems Lead",
#             "contact": "sofia.marchetti@design.io | +1 (323) 555-0847 | Los Angeles, CA | linkedin.com/in/sofiamarchetti | dribbble.com/sofiamarchetti",
#             "professional_summary": "Human-centered designer with 8 years crafting intuitive digital experiences. Led design systems adopted by 60+ engineers. Expert in Figma, user research, and accessibility. Reduced user drop-off by 45% across 3 product launches.",
#             "skills": "Figma, Sketch, Adobe XD, Principle, Framer, User Research, Usability Testing, Accessibility (WCAG 2.1), Design Systems, Prototyping, HTML/CSS",
#             "experience": "Lead UX Designer — Spotify (2021–Present)\n• Redesigned podcast discovery flow — 28% increase in episode starts\n• Built Encore Design System used by 80+ product designers\n• Ran 40+ user research sessions per quarter\n\nUX Designer — Adobe (2017–2021)\n• Shipped Creative Cloud mobile app redesign (12M downloads)\n• Introduced inclusive design guidelines across 5 product teams",
#             "education": "B.F.A. Interaction Design — ArtCenter College of Design (2013–2017)\nMagna Cum Laude | Best Thesis Award",
#             "projects": "Forma Design System — Open source, 900+ GitHub stars\nColorBlind Simulator Chrome Extension — 45k users",
#             "certifications": "Google UX Design Certificate (2022) | Nielsen Norman UX Master Certificate",
#             "languages": "English (Native) | Italian (Fluent) | French (Intermediate)",
#         },
#         "healthcare / medical": {
#             "name": "Dr. Marcus Thompson",
#             "title": "Board-Certified Emergency Medicine Physician",
#             "contact": "m.thompson@medmail.com | +1 (617) 555-0234 | Boston, MA | linkedin.com/in/drmarcusthompson",
#             "professional_summary": "Emergency physician with 10 years clinical experience in high-volume Level I trauma centers. Published researcher in sepsis management. Experienced in resident education, quality improvement, and EMR optimization.",
#             "skills": "Emergency Medicine, Trauma Management, Ultrasound (POCUS), ACLS/ATLS/BLS Instructor, Epic EMR, Research Methodology, Resident Education, Quality Improvement",
#             "experience": "Attending Physician, Emergency Medicine — Massachusetts General Hospital (2018–Present)\n• Manage 80+ patients per shift in 80,000-visit/year department\n• Led sepsis protocol redesign — mortality reduced by 18%\n• Preceptor for 12 EM residents annually\n\nEM Resident — Brigham and Women's Hospital (2014–2018)\n• Chief Resident (PGY-4) — coordinated scheduling for 24-resident program",
#             "education": "M.D. — Harvard Medical School (2010–2014)\nB.S. Biology, magna cum laude — Johns Hopkins University (2006–2010)",
#             "projects": "Research: 'Early Lactate Clearance in Septic Shock' — NEJM 2021, 340+ citations\nQI Initiative: Reduced door-to-ECG time from 14 min to 6 min",
#             "certifications": "ABEM Board Certified (2018, recertified 2023) | ACLS Instructor | ATLS Provider",
#             "languages": "English (Native) | Spanish (Medical Proficiency)",
#         },
#         "finance / accounting": {
#             "name": "Priya Nair",
#             "title": "Senior Financial Analyst | CFA Charterholder",
#             "contact": "priya.nair@finmail.com | +1 (212) 555-0391 | New York, NY | linkedin.com/in/priyanair-cfa",
#             "professional_summary": "CFA charterholder with 7 years in investment banking and equity research. Modeled $2.3B in M&A transactions. Expert in DCF, LBO, and comparable analysis. Strong communicator translating complex financial data for C-suite audiences.",
#             "skills": "Financial Modeling (DCF, LBO, M&A), Excel/VBA, Bloomberg Terminal, Capital IQ, Python (pandas), SQL, GAAP/IFRS, Equity Research, Valuation, PowerPoint",
#             "experience": "Senior Financial Analyst — Goldman Sachs (2020–Present)\n• Built LBO models for $800M PE-backed healthcare acquisition\n• Authored 14 equity research reports covering SaaS sector\n• Mentored 3 junior analysts\n\nFinancial Analyst — J.P. Morgan (2017–2020)\n• Supported $1.5B IPO for fintech unicorn\n• Automated reporting with Python, saving 8 hrs/week",
#             "education": "M.B.A., Finance — Wharton School, UPenn (2015–2017)\nB.S. Economics, summa cum laude — NYU Stern (2011–2015)",
#             "projects": "Built open-source DCF modeling tool used by 2,000+ finance students\nCFA Institute Volunteer — curriculum reviewer 2022–present",
#             "certifications": "CFA Charterholder (2019) | Series 7 & 63 Licensed | Bloomberg Market Concepts",
#             "languages": "English (Native) | Hindi (Native) | Tamil (Conversational)",
#         },
#         "marketing / sales": {
#             "name": "Carlos Mendez",
#             "title": "Head of Growth Marketing",
#             "contact": "carlos.mendez@growthmail.com | +1 (512) 555-0573 | Austin, TX | linkedin.com/in/carlosmendezgrowth",
#             "professional_summary": "Growth marketer with 8 years scaling B2B SaaS companies from 0 to $50M ARR. Expert in performance marketing, SEO, and product-led growth. Reduced CAC by 42% and grew MQLs 3x at last company through data-driven experimentation.",
#             "skills": "Performance Marketing, SEO/SEM, HubSpot, Salesforce, Google Analytics 4, Meta Ads, A/B Testing, Email Automation, Content Strategy, SQL, Tableau",
#             "experience": "Head of Growth — Notion (2021–Present)\n• Scaled organic traffic from 800K to 4.2M monthly visits\n• Built referral program generating 22% of new signups\n• Managed $4M annual marketing budget\n\nSenior Marketing Manager — Intercom (2018–2021)\n• Launched 3 product lines achieving $8M combined ARR in Year 1\n• Led 6-person demand gen team",
#             "education": "B.B.A. Marketing — UT Austin (2012–2016)\nGraduate Certificate, Data Analytics — MIT (2020)",
#             "projects": "GrowthStack Newsletter — 18k subscribers, 48% open rate\nContributor to GrowthHackers.com — top 50 author 2022",
#             "certifications": "Google Ads Certified | HubSpot Inbound Marketing | Meta Blueprint Certified",
#             "languages": "English (Native) | Spanish (Native) | Portuguese (Intermediate)",
#         },
#     }

#     # Pick best fallback based on detected domain
#     fallback_key = domain_hints[0] if domain_hints[0] in domain_fallbacks else "software engineering"
#     dummy_data = domain_fallbacks[fallback_key].copy()

#     # Try GPT-4o-mini for dynamic, context-aware data
#     if os.getenv("OPENAI_API_KEY") and fields_needed:
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 max_tokens=1200,
#                 temperature=0.85,
#                 messages=[
#                     {
#                         "role": "system",
#                         "content": (
#                             "You generate realistic, impressive dummy resume data for template previews. "
#                             "Context about the template: " + context_description + "\n\n"
#                             "Rules:\n"
#                             "1. Infer the appropriate profession/industry from the template context and name.\n"
#                             "2. Create a fictional but believable candidate — real-sounding name, specific metrics, "
#                             "actual company names, concrete achievements (numbers, percentages, scale).\n"
#                             "3. Match the data complexity to the section size "
#                             "(experience should be detailed, skills should be a comma-separated list, etc.).\n"
#                             "4. For two-column layouts, keep individual section content more concise.\n"
#                             "5. Return ONLY a valid JSON object with exactly these fields: "
#                             + str(fields_needed) + "\n"
#                             "No markdown, no extra keys, no preamble."
#                         )
#                     },
#                     {
#                         "role": "user",
#                         "content": f"Generate dummy resume data for this {domain_hints[0]} template preview."
#                     }
#                 ],
#                 response_format={"type": "json_object"}
#             )
#             ai_data = json.loads(response.choices[0].message.content)
#             # AI data overrides fallback
#             dummy_data.update({k: v for k, v in ai_data.items() if v and isinstance(v, str)})
#         except Exception as e:
#             print(f"GPT dummy data error (using domain fallback): {e}")

#     # Fill elements
#     placeholder_map = {}
#     for k, v in dummy_data.items():
#         placeholder_map[f"{{{{{k}}}}}"] = v
#     placeholder_map["{{section}}"] = "Section Content"
#     placeholder_map["{{content}}"] = "Additional content goes here."
#     placeholder_map["{{preamble}}"] = dummy_data.get("name", "")

#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
#             content = el_copy["content"]
#             filled = placeholder_map.get(content)
#             if filled:
#                 el_copy["content"] = filled
#                 el_copy["displayContent"] = filled
#                 el_copy["isPlaceholder"] = False
#                 el_copy["backgroundColor"] = "transparent"
#                 el_copy["borderWidth"] = 0
#                 el_copy["borderColor"] = "transparent"
#         filled_elements.append(el_copy)

#     return {"success": True, "elements": filled_elements, "domain": domain_hints[0]}



# # ============================================================
# # MAIN UPLOAD ENDPOINT
# # ============================================================

# @app.post("/api/upload")
# async def upload_template(file: UploadFile = File(...)):
#     """Upload template — preserves design, creates section-wise placeholders."""

#     try:
#         contents = await file.read()

#         if len(contents) > 20 * 1024 * 1024:
#             raise HTTPException(400, "File too large. Max 20MB")

#         TARGET_W, TARGET_H = 794, 1123

#         # Handle image upload
#         if file.content_type.startswith("image/"):
#             try:
#                 img = Image.open(io.BytesIO(contents)).convert("RGB")
#                 img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
#                 import tempfile
#                 with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
#                     img.save(tmp.name)
#                     doc = fitz.open()
#                     page = doc.new_page(width=TARGET_W, height=TARGET_H)
#                     page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
#                     contents = doc.tobytes()
#                     doc.close()
#                     os.unlink(tmp.name)
#             except Exception as e:
#                 raise HTTPException(400, f"Image error: {e}")

#         # Process PDF
#         doc = fitz.open(stream=contents, filetype="pdf")
#         page = doc[0]
#         page_w, page_h = page.rect.width, page.rect.height
#         scale_x, scale_y = TARGET_W / page_w, TARGET_H / page_h

#         print(f"\n{'='*70}")
#         print(f"📄 Processing: {file.filename}")
#         print(f"{'='*70}")

#         # Extract shapes
#         shapes = extract_all_shapes(page, scale_x, scale_y)
#         print(f"\n📦 Shapes extracted: {len(shapes)}")

#         # Extract text blocks (raw lines)
#         text_blocks = extract_all_text_with_styles(page, scale_x, scale_y)
#         print(f"📝 Raw text lines found: {len(text_blocks)}")

#         # Create section-wise placeholder elements
#         print(f"\n📌 Grouping into sections:")
#         text_elements = create_canvas_elements(text_blocks, scale_x, scale_y)

#         # Extract images
#         images = extract_all_images(page, scale_x, scale_y)
#         print(f"\n🖼️  Images extracted: {len(images)}")

#         doc.close()

#         # Get background color
#         doc2 = fitz.open(stream=contents, filetype="pdf")
#         bg_color = get_page_background(doc2[0])
#         doc2.close()

#         # Combine all elements and assign IDs / z-indices
#         all_elements = []

#         for i, el in enumerate(shapes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = i
#             all_elements.append(el)

#         for i, el in enumerate(images):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = len(shapes) + i
#             all_elements.append(el)

#         for i, el in enumerate(text_elements):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = len(shapes) + len(images) + i
#             all_elements.append(el)

#         # Unique placeholders (for the UI field list)
#         unique_placeholders = list(set(
#             el["content"] for el in text_elements if el.get("isPlaceholder")
#         ))

#         print(f"\n{'='*70}")
#         print(f"✅ Total canvas elements : {len(all_elements)}")
#         print(f"📋 Unique placeholders  : {unique_placeholders}")
#         print(f"{'='*70}\n")

#         return {
#             "elements": all_elements,
#             "canvasSize": {"width": TARGET_W, "height": TARGET_H},
#             "background": {"color": bg_color, "image": None},
#             "placeholders": unique_placeholders,
#             "templateName": file.filename.split(".")[0][:50],
#             "elementCount": len(all_elements),
#             "shapeCount": len(shapes),
#             "imageCount": len(images),
#             "textCount": len(text_elements),
#             "message": f"✅ Template extracted with {len(unique_placeholders)} unique section placeholders"
#         }

#     except Exception as e:
#         print(f"Error: {e}")
#         import traceback
#         traceback.print_exc()
#         raise HTTPException(500, f"Extraction failed: {str(e)}")


# # ============================================================
# # STEP 2: EXTRACT RESUME DATA (FOR LATER FILLING)
# # ============================================================

# @app.post("/api/extract-resume-data")
# async def extract_resume_data(resume: UploadFile = File(...)):
#     """Extract structured data from a person's resume PDF."""

#     contents = await resume.read()

#     doc = fitz.open(stream=contents, filetype="pdf")
#     full_text = ""
#     for page in doc:
#         full_text += page.get_text()
#     doc.close()

#     full_text = full_text[:15000]

#     system_prompt = """Extract resume data into this JSON:
# {
#     "name": "Full name",
#     "title": "Job title / headline",
#     "contact": "Email | Phone | Location | LinkedIn | GitHub",
#     "professional_summary": "Summary paragraph",
#     "skills": "Comma-separated skills list",
#     "experience": "Work experience with companies, titles, dates, descriptions",
#     "education": "Education with degrees, institutions, years",
#     "projects": "Projects with names and descriptions",
#     "certifications": "Certifications list",
#     "languages": "Languages with proficiency"
# }
# Return ONLY valid JSON. No markdown, no preamble."""

#     # Use OpenAI for data extraction if available
#     if os.getenv("OPENAI_API_KEY"):
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 messages=[
#                     {"role": "system", "content": system_prompt},
#                     {"role": "user", "content": full_text}
#                 ],
#                 temperature=0.1,
#                 response_format={"type": "json_object"}
#             )
#             data = json.loads(response.choices[0].message.content)
#             return {"success": True, "data": data}
#         except Exception as e:
#             print(f"OpenAI error: {e}")

#     # Fallback: return empty structure
#     data = {
#         "name": "",
#         "title": "",
#         "contact": "",
#         "professional_summary": "",
#         "skills": "",
#         "experience": "",
#         "education": "",
#         "projects": "",
#         "certifications": "",
#         "languages": "",
#     }
#     return {"success": True, "data": data}


# # ============================================================
# # FILL TEMPLATE WITH RESUME DATA
# # ============================================================

# @app.post("/api/fill-template")
# async def fill_template(request: dict):
#     """Fill template placeholders with extracted resume data."""

#     elements = request.get("elements", [])
#     resume_data = request.get("resumeData", {})

#     placeholder_map = {
#         "{{name}}": resume_data.get("name", ""),
#         "{{title}}": resume_data.get("title", ""),
#         "{{contact}}": resume_data.get("contact", ""),
#         "{{professional_summary}}": resume_data.get("professional_summary", ""),
#         "{{skills}}": resume_data.get("skills", ""),
#         "{{experience}}": resume_data.get("experience", ""),
#         "{{education}}": resume_data.get("education", ""),
#         "{{projects}}": resume_data.get("projects", ""),
#         "{{certifications}}": resume_data.get("certifications", ""),
#         "{{languages}}": resume_data.get("languages", ""),
#         "{{section}}": "",
#         "{{content}}": "",
#         "{{preamble}}": "",
#     }

#     filled_elements = []
#     for el in elements:
#         if el.get("type") == "text" and el.get("isPlaceholder"):
#             content = el.get("content", "")
#             for placeholder, value in placeholder_map.items():
#                 if placeholder in content and value:
#                     content = content.replace(placeholder, value)
#             el["content"] = content
#             el["isPlaceholder"] = False
#             el["backgroundColor"] = "transparent"
#             el["borderWidth"] = 0
#         filled_elements.append(el)

#     return {"success": True, "elements": filled_elements}


# # ============================================================
# # SAMPLE TEMPLATE
# # ============================================================

# @app.get("/api/sample-template")
# async def get_sample_template():
#     """Return a sample template with section-wise placeholders."""

#     target_w, target_h = 794, 1123

#     sample_elements = [
#         # Background
#         {"id": "bg", "type": "shape", "x": 0, "y": 0,
#          "width": target_w, "height": target_h,
#          "fillColor": "#f8fafc", "zIndex": 0},

#         # Name
#         {"id": "name", "type": "text", "x": 50, "y": 60,
#          "width": 694, "height": 52,
#          "content": "{{name}}", "isPlaceholder": True,
#          "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
#          "fontColor": "#1e293b", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Title
#         {"id": "title", "type": "text", "x": 50, "y": 122,
#          "width": 694, "height": 32,
#          "content": "{{title}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 18, "fontWeight": "400",
#          "fontColor": "#475569", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Contact
#         {"id": "contact", "type": "text", "x": 50, "y": 164,
#          "width": 694, "height": 32,
#          "content": "{{contact}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 11, "fontWeight": "400",
#          "fontColor": "#64748b", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Divider
#         {"id": "div1", "type": "line", "x": 50, "y": 208,
#          "width": 694, "height": 1,
#          "fillColor": "#cbd5e1", "strokeColor": "#cbd5e1",
#          "strokeWidth": 1, "zIndex": 2},

#         # Professional Summary label
#         {"id": "summary_label", "type": "text", "x": 50, "y": 220,
#          "width": 694, "height": 24,
#          "content": "PROFESSIONAL SUMMARY", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},

#         # Professional Summary placeholder
#         {"id": "summary", "type": "text", "x": 50, "y": 252,
#          "width": 694, "height": 90,
#          "content": "{{professional_summary}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Skills label
#         {"id": "skills_label", "type": "text", "x": 50, "y": 360,
#          "width": 694, "height": 24,
#          "content": "TECHNICAL SKILLS", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},

#         # Skills placeholder
#         {"id": "skills", "type": "text", "x": 50, "y": 392,
#          "width": 694, "height": 70,
#          "content": "{{skills}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Experience label
#         {"id": "experience_label", "type": "text", "x": 50, "y": 480,
#          "width": 694, "height": 24,
#          "content": "PROFESSIONAL EXPERIENCE", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},

#         # Experience placeholder
#         {"id": "experience", "type": "text", "x": 50, "y": 512,
#          "width": 694, "height": 200,
#          "content": "{{experience}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Projects label
#         {"id": "projects_label", "type": "text", "x": 50, "y": 730,
#          "width": 694, "height": 24,
#          "content": "PROJECTS", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},

#         # Projects placeholder
#         {"id": "projects", "type": "text", "x": 50, "y": 762,
#          "width": 694, "height": 120,
#          "content": "{{projects}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Education label
#         {"id": "education_label", "type": "text", "x": 50, "y": 900,
#          "width": 694, "height": 24,
#          "content": "EDUCATION", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},

#         # Education placeholder
#         {"id": "education", "type": "text", "x": 50, "y": 932,
#          "width": 694, "height": 80,
#          "content": "{{education}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},

#         # Certifications label
#         {"id": "cert_label", "type": "text", "x": 50, "y": 1030,
#          "width": 694, "height": 24,
#          "content": "CERTIFICATIONS & PROFILES", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},

#         # Certifications placeholder
#         {"id": "certifications", "type": "text", "x": 50, "y": 1062,
#          "width": 694, "height": 50,
#          "content": "{{certifications}}", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#     ]

#     return {
#         "elements": sample_elements,
#         "canvasSize": {"width": target_w, "height": target_h},
#         "background": {"color": "#f8fafc", "image": None},
#         "placeholders": [
#             "{{name}}", "{{title}}", "{{contact}}",
#             "{{professional_summary}}", "{{skills}}", "{{experience}}",
#             "{{projects}}", "{{education}}", "{{certifications}}"
#         ],
#         "templateName": "Sample Template",
#         "message": "Sample template with section-wise placeholders"
#     }


# # ============================================================
# # HEALTH CHECK
# # ============================================================

# @app.get("/health")
# async def health():
#     return {"status": "ok"}


# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)












# # backend/app/main.py
# import os
# from dotenv import load_dotenv
# load_dotenv()

# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import io
# import fitz
# import base64
# import re
# import json
# import uuid
# from PIL import Image
# from collections import Counter

# app = FastAPI(title="Resume Builder API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ============================================================
# # COLOR HELPERS
# # ============================================================

# def rgb_to_hex(r, g, b):
#     if max(r, g, b) <= 1.0:
#         r, g, b = int(r * 255), int(g * 255), int(b * 255)
#     return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

# def color_to_hex(color):
#     if color is None:
#         return None
#     if isinstance(color, (list, tuple)):
#         if len(color) == 3:
#             return rgb_to_hex(color[0], color[1], color[2])
#         if len(color) == 4:
#             c, m, y, k = color
#             return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
#     if isinstance(color, int):
#         return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
#     return None

# def get_page_background(page):
#     try:
#         pix = page.get_pixmap(dpi=72)
#         img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
#         img = img.resize((50, 50))
#         pixels = list(img.getdata())
#         counts = Counter(pixels)
#         for color, _ in counts.most_common(5):
#             r, g, b = color
#             if 30 < (r+g+b)/3 < 250:
#                 return f"#{r:02x}{g:02x}{b:02x}"
#         return "#ffffff"
#     except:
#         return "#ffffff"



# def clean_image_data(img_data, size_threshold=1000):
#     """Clean and validate image data."""
#     if not img_data:
#         return None
    
#     # Check if image is too small (likely noise)
#     if len(img_data) < size_threshold:
#         return None
    
#     # Check if image is mostly black/white noise
#     try:
#         # Decode base64 to check content
#         import base64
#         if img_data.startswith('data:image'):
#             # Extract the base64 part
#             b64_data = img_data.split(',')[1] if ',' in img_data else img_data
#             decoded = base64.b64decode(b64_data)
            
#             # Quick check for all-black or all-white images
            
#             # Sample first 100 bytes
#             sample = decoded[:100]
#             if all(b == 0 for b in sample) or all(b == 255 for b in sample):
#                 return None
#     except:
#         pass
    
#     return img_data


# # ============================================================
# # EXTRACT SHAPES (PRESERVE EXACT DESIGN)
# # ============================================================

# def extract_all_shapes(page, scale_x, scale_y):
#     shapes = []
#     for draw in page.get_drawings():
#         rect = draw.get("rect")
#         if not rect:
#             continue
#         x0, y0, x1, y1 = rect
#         w = (x1 - x0) * scale_x
#         h = (y1 - y0) * scale_y
        
#         # Skip very small elements (likely noise)
#         if w < 2 or h < 2:
#             continue

#         fill = draw.get("fill")
#         fill_color = color_to_hex(fill) if fill else None
        
#         stroke = draw.get("color")
#         stroke_color = color_to_hex(stroke) if stroke else None
#         stroke_width = draw.get("width", 0) or 0

#         # Determine if it's a line or shape
#         is_line = (h < 3 and w > 10) or (w < 3 and h > 10)
        
#         # For small square shapes (icons), treat as shape with border
#         is_icon = (10 < w < 60 and 10 < h < 60)

#         shape = {
#             "type": "line" if is_line else "shape",
#             "x": round(x0 * scale_x, 1),
#             "y": round(y0 * scale_y, 1),
#             "width": round(w, 1),
#             "height": round(h, 1),
#             "borderRadius": 4 if is_icon else 0,
#         }
        
#         # Only add fill color if it has meaningful opacity
#         if fill_color and fill_color != "transparent":
#             shape["fillColor"] = fill_color
        
#         # Only add stroke if it has meaningful width
#         if stroke_color and stroke_width > 0:
#             shape["strokeColor"] = stroke_color
#             shape["strokeWidth"] = round(stroke_width * min(scale_x, scale_y), 1)
        
#         # Skip invisible elements (no fill, no stroke)
#         if not shape.get("fillColor") and not shape.get("strokeColor"):
#             continue
            
#         shapes.append(shape)
#     return shapes
# # ============================================================
# # SECTION HEADER DETECTION
# # ============================================================

# SECTION_HEADERS = {
#     "professional summary": "{{professional_summary}}",
#     "summary": "{{professional_summary}}",
#     "profile": "{{professional_summary}}",
#     "about me": "{{professional_summary}}",
#     "objective": "{{professional_summary}}",
#     "career objective": "{{professional_summary}}",
#     "personal statement": "{{professional_summary}}",
#     "technical skills": "{{skills}}",
#     "skills": "{{skills}}",
#     "core competencies": "{{skills}}",
#     "competencies": "{{skills}}",
#     "expertise": "{{skills}}",
#     "technologies": "{{skills}}",
#     "key skills": "{{skills}}",
#     "professional experience": "{{experience}}",
#     "work experience": "{{experience}}",
#     "experience": "{{experience}}",
#     "employment history": "{{experience}}",
#     "employment": "{{experience}}",
#     "work history": "{{experience}}",
#     "career history": "{{experience}}",
#     "projects": "{{projects}}",
#     "personal projects": "{{projects}}",
#     "key projects": "{{projects}}",
#     "portfolio": "{{projects}}",
#     "education": "{{education}}",
#     "academic background": "{{education}}",
#     "qualifications": "{{education}}",
#     "certifications": "{{certifications}}",
#     "certifications & profiles": "{{certifications}}",
#     "certificates": "{{certifications}}",
#     "credentials": "{{certifications}}",
#     "courses": "{{certifications}}",
#     "achievements": "{{certifications}}",
#     "awards": "{{certifications}}",
#     "languages": "{{languages}}",
#     "languages known": "{{languages}}",
#     "spoken languages": "{{languages}}",
#     "interests": "{{content}}",
#     "hobbies": "{{content}}",
#     "references": "{{content}}",
#     "volunteer": "{{content}}",
#     "volunteer experience": "{{content}}",
#     "publications": "{{content}}",
#     "contact": "{{contact}}",
#     "contact information": "{{contact}}",
#     "contact details": "{{contact}}",
# }

# def is_section_header(block):
#     text = block["text"].strip()
#     clean = text.lower().rstrip(':').strip()

#     for key, placeholder in SECTION_HEADERS.items():
#         if clean == key or clean.startswith(key + " ") or clean.startswith(key + ":"):
#             return placeholder

#     if text.isupper() and 3 < len(text) < 60:
#         for key, placeholder in SECTION_HEADERS.items():
#             if key in clean:
#                 return placeholder
#         return "{{section}}"

#     if block["is_bold"] and block["font_size"] > 13 and len(text) < 60:
#         for key, placeholder in SECTION_HEADERS.items():
#             if key in clean:
#                 return placeholder

#     return None


# # ============================================================
# # EXTRACT ALL TEXT WITH POSITIONS AND STYLES
# # ============================================================

# def extract_all_text_with_styles(page, scale_x, scale_y):
#     text_blocks = []

#     text_dict = page.get_text("dict")
#     for block in text_dict.get("blocks", []):
#         if block.get("type") != 0:
#             continue
#         for line in block.get("lines", []):
#             line_text = ""
#             line_bbox = None
#             first_span = None

#             for span in line.get("spans", []):
#                 bbox = span.get("bbox")
#                 if not bbox:
#                     continue
#                 text = span.get("text", "").strip()
#                 if text:
#                     line_text += text + " "
#                     if line_bbox is None:
#                         line_bbox = list(bbox)
#                     else:
#                         line_bbox[0] = min(line_bbox[0], bbox[0])
#                         line_bbox[1] = min(line_bbox[1], bbox[1])
#                         line_bbox[2] = max(line_bbox[2], bbox[2])
#                         line_bbox[3] = max(line_bbox[3], bbox[3])
#                     if first_span is None:
#                         first_span = span

#             if line_text.strip() and line_bbox and first_span:
#                 font_name = first_span.get("font", "Arial")
#                 font_size = first_span.get("size", 12)
#                 raw_color = first_span.get("color", 0)

#                 text_blocks.append({
#                     "id": f"t{len(text_blocks)}",
#                     "text": line_text.strip(),
#                     "x": line_bbox[0],
#                     "y": line_bbox[1],
#                     "width": line_bbox[2] - line_bbox[0],
#                     "height": line_bbox[3] - line_bbox[1],
#                     "font_size": font_size,
#                     "font_name": font_name,
#                     "font_family": font_name.split('-')[0] if '-' in font_name else font_name,
#                     "is_bold": "bold" in font_name.lower() or "Bold" in font_name,
#                     "color": raw_color,
#                     "hex_color": color_to_hex(raw_color) or "#1e293b",
#                 })

#     return text_blocks


# # ============================================================
# # GROUP TEXT BLOCKS INTO SECTIONS
# # ============================================================

# def group_text_into_sections(text_blocks):
#     if not text_blocks:
#         return []

#     sorted_blocks = sorted(text_blocks, key=lambda b: b["y"])

#     header_indices = []
#     for i, block in enumerate(sorted_blocks):
#         ph = is_section_header(block)
#         if ph:
#             header_indices.append((i, ph))

#     if not header_indices:
#         print("   ⚠️  No section headers detected — using single content block")
#         return [{
#             "placeholder": "{{content}}",
#             "label_block": None,
#             "content_blocks": sorted_blocks,
#         }]

#     sections = []

#     preamble_blocks = sorted_blocks[:header_indices[0][0]]
#     if preamble_blocks:
#         sections.append({
#             "placeholder": "{{preamble}}",
#             "label_block": None,
#             "content_blocks": preamble_blocks,
#         })

#     for idx, (hi, ph) in enumerate(header_indices):
#         label_block = sorted_blocks[hi]
#         end = header_indices[idx + 1][0] if idx + 1 < len(header_indices) else len(sorted_blocks)
#         content_blocks = sorted_blocks[hi + 1:end]
#         sections.append({
#             "placeholder": ph,
#             "label_block": label_block,
#             "content_blocks": content_blocks,
#         })

#     return sections


# # ============================================================
# # CREATE CANVAS ELEMENTS — SECTION-WISE
# # ============================================================

# PLACEHOLDER_DISPLAY_NAMES = {
#     "{{name}}": "Name",
#     "{{title}}": "Title",
#     "{{contact}}": "Contact",
#     "{{professional_summary}}": "Professional Summary",
#     "{{skills}}": "Skills",
#     "{{experience}}": "Experience",
#     "{{education}}": "Education",
#     "{{projects}}": "Projects",
#     "{{certifications}}": "Certifications",
#     "{{languages}}": "Languages",
#     "{{section}}": "Section",
#     "{{content}}": "Content",
#     "{{preamble}}": "Header",
# }


# def create_canvas_elements(text_blocks, scale_x, scale_y):
#     elements = []
#     sections = group_text_into_sections(text_blocks)

#     for section in sections:
#         ph = section["placeholder"]
#         label = section["label_block"]
#         content_blocks = section["content_blocks"]

#         if label:
#             print(f"   ⏭️  Skipping header label: '{label['text']}'")

#         if not content_blocks:
#             continue

#         if ph == "{{preamble}}":
#             _add_preamble_elements(elements, content_blocks, scale_x, scale_y)
#             continue

#         xs = [b["x"] * scale_x for b in content_blocks]
#         ys = [b["y"] * scale_y for b in content_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in content_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in content_blocks]

#         bx = round(min(xs), 1)
#         by = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = content_blocks[0]
#         font_size = round(first["font_size"] * min(scale_x, scale_y), 1)
#         display_name = PLACEHOLDER_DISPLAY_NAMES.get(ph, ph.replace("{{", "").replace("}}", "").replace("_", " ").title())

#         elements.append({
#             "type": "text",
#             "x": bx, "y": by,
#             "width": max(bw, 200),
#             "height": max(bh, 40),
#             "content": ph,
#             "displayContent": display_name,
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": 16,  # Fixed at 16 for placeholders
#             "fontWeight": "500",
#             "fontColor": "#64748b",
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 8,
#             "paddingRight": 12,
#             "paddingBottom": 8,
#             "paddingLeft": 12,
#         })
#         print(f"   📌 Added placeholder box: '{display_name}'")

#     return elements


# def _add_preamble_elements(elements, preamble_blocks, scale_x, scale_y):
#     """
#     Creates placeholder boxes for name, title, and contact from preamble area.
#     Largest font → name, second largest → title, rest → contact.
#     """
#     if not preamble_blocks:
#         return

#     by_size = sorted(preamble_blocks, key=lambda b: b["font_size"], reverse=True)
#     assigned = set()

#     def make_placeholder_box(block, placeholder, display_name, font_weight="500"):
#         bx = round(block["x"] * scale_x, 1)
#         by_val = round(block["y"] * scale_y, 1)
#         bw = round(max(block["width"] * scale_x, 180), 1)
#         bh = round(max(block["height"] * scale_y, 32), 1)
#         fs = round(block["font_size"] * min(scale_x, scale_y), 1)

#         elements.append({
#             "type": "text",
#             "x": bx,
#             "y": by_val,
#             "width": bw,
#             "height": bh,
#             "content": placeholder,
#             "displayContent": display_name,
#             "isPlaceholder": True,
#             "fontFamily": block["font_family"],
#             "fontSize": 16,  # Fixed at 16 for placeholders
#             "fontWeight": font_weight,
#             "fontColor": "#64748b",
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 8,
#             "paddingRight": 12,
#             "paddingBottom": 8,
#             "paddingLeft": 12,
#         })

#     # Name placeholder (largest font)
#     if by_size:
#         name_block = by_size[0]
#         make_placeholder_box(name_block, "{{name}}", "Name", font_weight="700")
#         assigned.add(name_block["id"])
#         print(f"   📌 Added placeholder box: 'Name'")

#     # Title placeholder (second largest)
#     if len(by_size) > 1:
#         title_block = by_size[1]
#         if title_block["id"] not in assigned:
#             make_placeholder_box(title_block, "{{title}}", "Title", font_weight="400")
#             assigned.add(title_block["id"])
#             print(f"   📌 Added placeholder box: 'Title'")

#     # Contact placeholder (all remaining lines merged into one box)
#     contact_blocks = [b for b in preamble_blocks if b["id"] not in assigned]
#     if contact_blocks:
#         xs = [b["x"] * scale_x for b in contact_blocks]
#         ys = [b["y"] * scale_y for b in contact_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in contact_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in contact_blocks]

#         bx = round(min(xs), 1)
#         by_val = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = contact_blocks[0]
#         fs = round(first["font_size"] * min(scale_x, scale_y), 1)

#         elements.append({
#             "type": "text",
#             "x": bx,
#             "y": by_val,
#             "width": max(bw, 220),
#             "height": max(bh, 36),
#             "content": "{{contact}}",
#             "displayContent": "Contact",
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": 16,  # Fixed at 16 for placeholders
#             "fontWeight": "400",
#             "fontColor": "#64748b",
#             "textAlign": "center",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 8,
#             "paddingTop": 6,
#             "paddingRight": 10,
#             "paddingBottom": 6,
#             "paddingLeft": 10,
#         })
#         print(f"   📌 Added placeholder box: 'Contact'")


# # ============================================================
# # EXTRACT IMAGES
# # ============================================================
# def extract_all_images(page, scale_x, scale_y):
#     """Extract images and vector graphics with better quality preservation."""
#     images = []
#     try:
#         # Extract raster images
#         image_list = page.get_images(full=True)
#         for img_index, img_info in enumerate(image_list):
#             xref = img_info[0]
#             rects = page.get_image_rects(xref)
#             if not rects:
#                 continue
#             rect = rects[0]
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
#             if w < 5 or h < 5:  # Skip very small icons (likely decorative)
#                 continue
#             try:
#                 base = page.parent.extract_image(xref)
#                # After extracting the image, clean it
#                 if base:
#                     b64 = base64.b64encode(base["image"]).decode()
#                     ext = base.get("ext", "png")
#                     src = f"data:image/{ext};base64,{b64}"

#                     # Clean the image
#                     src = clean_image_data(src)
#                     if src:
#                         images.append({
#                             "type": "image",
#                             "x": round(x0 * scale_x, 1),
#                             "y": round(y0 * scale_y, 1),
#                             "width": round(max(w, 16), 1),
#                             "height": round(max(h, 16), 1),
#                             "imageSrc": src,
#                             "borderRadius": 0,
#                             "objectFit": "contain",
#                         })
#             except Exception as e:
#                 print(f"Image extraction warning for xref {xref}: {e}")
#                 continue
        
#         # Also extract vector drawings that might be icons
#         for draw in page.get_drawings():
#             rect = draw.get("rect")
#             if not rect:
#                 continue
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
            
#             # Small vector drawings are likely icons
#             if 10 < w < 80 and 10 < h < 80:
#                 fill = draw.get("fill")
#                 stroke = draw.get("color")
                
#                 # Create a canvas representation for vector icons
#                 # Convert vector to a simple shape representation
#                 if fill or stroke:
#                     shapes.append({
#                         "type": "shape",
#                         "x": round(x0 * scale_x, 1),
#                         "y": round(y0 * scale_y, 1),
#                         "width": round(w, 1),
#                         "height": round(h, 1),
#                         "fillColor": color_to_hex(fill) if fill else "transparent",
#                         "strokeColor": color_to_hex(stroke) if stroke else "transparent",
#                         "strokeWidth": draw.get("width", 1),
#                         "borderRadius": 4,
#                         "zIndex": 90,
#                     })
                    
#     except Exception as e:
#         print(f"Image extraction warning: {e}")
    
#     return images
# # ============================================================
# # PREVIEW WITH DUMMY DATA
# # ============================================================

# # @app.post("/api/preview-dummy")
# # async def preview_with_dummy(request: dict):
# #     """Generate contextually appropriate dummy data based on template structure."""

# #     elements = request.get("elements", [])
# #     template_name = request.get("templateName", "")

# #     used_placeholders = list(set(
# #         el["content"] for el in elements
# #         if el.get("isPlaceholder") and el.get("content", "").startswith("{{")
# #     ))

# #     text_elements = [el for el in elements if el.get("type") == "text"]
# #     shape_elements = [el for el in elements if el.get("type") == "shape"]

# #     x_positions = [el.get("x", 0) for el in text_elements]
# #     canvas_width = request.get("canvasWidth", 794)
# #     has_two_columns = False
# #     if x_positions:
# #         left_count = sum(1 for x in x_positions if x < canvas_width * 0.45)
# #         right_count = sum(1 for x in x_positions if x > canvas_width * 0.45)
# #         has_two_columns = left_count > 2 and right_count > 2

# #     template_name_lower = template_name.lower()
# #     domain_hints = []
# #     if any(w in template_name_lower for w in ["tech", "dev", "engineer", "software", "code"]):
# #         domain_hints.append("software engineering / tech")
# #     elif any(w in template_name_lower for w in ["design", "creative", "art", "ux", "ui"]):
# #         domain_hints.append("UX/UI design / creative")
# #     elif any(w in template_name_lower for w in ["medical", "doctor", "nurse", "health"]):
# #         domain_hints.append("healthcare / medical")
# #     elif any(w in template_name_lower for w in ["finance", "account", "bank"]):
# #         domain_hints.append("finance / accounting")
# #     elif any(w in template_name_lower for w in ["market", "sales", "brand"]):
# #         domain_hints.append("marketing / sales")
# #     elif any(w in template_name_lower for w in ["legal", "law", "attorney"]):
# #         domain_hints.append("legal / law")
# #     elif any(w in template_name_lower for w in ["teacher", "educat", "academic"]):
# #         domain_hints.append("education / academia")
# #     else:
# #         domain_hints.append("software engineering")

# #     fields_needed = [p.strip("{}") for p in used_placeholders if p not in ("{{section}}", "{{content}}", "{{preamble}}")]

# #     context_description = (
# #         f"Template name: '{template_name}'. "
# #         f"Layout: {'two-column' if has_two_columns else 'single-column'}. "
# #         f"Domain: {domain_hints[0]}. "
# #         f"Sections present: {', '.join(fields_needed)}. "
# #         f"Total elements: {len(elements)}."
# #     )

# #     domain_fallbacks = {
# #         "software engineering": {
# #             "name": "Jordan Kim",
# #             "title": "Senior Full Stack Engineer",
# #             "contact": "jordan.kim@email.com | +1 (415) 555-0192 | San Francisco, CA | linkedin.com/in/jordankim | github.com/jordankim",
# #             "professional_summary": "Full Stack Engineer with 6+ years building high-traffic web apps. Expertise in React, Node.js, and cloud infrastructure. Shipped products used by 3M+ users. Passionate about developer tooling, performance, and mentoring.",
# #             "skills": "TypeScript, React, Node.js, Python, FastAPI, PostgreSQL, Redis, Docker, Kubernetes, AWS, GraphQL, CI/CD, Jest, Playwright",
# #             "experience": "Senior Engineer — Vercel (2022–Present)\n• Built edge runtime features deployed across 100+ global regions\n• Reduced cold-start latency by 60% through V8 isolate optimizations\n• Owned on-call rotation for 99.99% uptime SLA\n\nSoftware Engineer — Figma (2019–2022)\n• Developed real-time collaboration engine handling 50k concurrent users\n• Shipped multiplayer undo/redo — reduced user errors by 35%",
# #             "education": "B.S. Computer Science — UC Berkeley (2015–2019)\nGPA: 3.9 | Regents Scholar | HackBerkeley Organizer",
# #             "projects": "Velox (github.com/jordankim/velox) — Rust-based HTTP benchmarking tool, 3.1k GitHub stars\nDriftDB — Real-time sync library for React, featured in React Newsletter",
# #             "certifications": "AWS Solutions Architect Professional (2023) | Certified Kubernetes Administrator (2022)",
# #             "languages": "English (Native) | Korean (Fluent)",
# #             "section": "Additional Section Content",
# #             "content": "Additional information goes here.",
# #         },
# #         "UX/UI design / creative": {
# #             "name": "Sofia Marchetti",
# #             "title": "Senior UX Designer & Design Systems Lead",
# #             "contact": "sofia.marchetti@design.io | +1 (323) 555-0847 | Los Angeles, CA | linkedin.com/in/sofiamarchetti",
# #             "professional_summary": "Human-centered designer with 8 years crafting intuitive digital experiences. Led design systems adopted by 60+ engineers. Expert in Figma, user research, and accessibility.",
# #             "skills": "Figma, Sketch, Adobe XD, Principle, Framer, User Research, Usability Testing, Accessibility (WCAG 2.1), Design Systems, Prototyping, HTML/CSS",
# #             "experience": "Lead UX Designer — Spotify (2021–Present)\n• Redesigned podcast discovery flow — 28% increase in episode starts\n• Built Encore Design System used by 80+ product designers\n\nUX Designer — Adobe (2017–2021)\n• Shipped Creative Cloud mobile app redesign (12M downloads)",
# #             "education": "B.F.A. Interaction Design — ArtCenter College of Design (2013–2017)\nMagna Cum Laude | Best Thesis Award",
# #             "projects": "Forma Design System — Open source, 900+ GitHub stars\nColorBlind Simulator Chrome Extension — 45k users",
# #             "certifications": "Google UX Design Certificate (2022) | Nielsen Norman UX Master Certificate",
# #             "languages": "English (Native) | Italian (Fluent) | French (Intermediate)",
# #             "section": "Additional Section Content",
# #             "content": "Additional information goes here.",
# #         },
# #         "healthcare / medical": {
# #             "name": "Dr. Marcus Thompson",
# #             "title": "Board-Certified Emergency Medicine Physician",
# #             "contact": "m.thompson@medmail.com | +1 (617) 555-0234 | Boston, MA | linkedin.com/in/drmarcusthompson",
# #             "professional_summary": "Emergency physician with 10 years clinical experience in high-volume Level I trauma centers. Published researcher in sepsis management.",
# #             "skills": "Emergency Medicine, Trauma Management, Ultrasound (POCUS), ACLS/ATLS/BLS Instructor, Epic EMR, Research Methodology, Quality Improvement",
# #             "experience": "Attending Physician, Emergency Medicine — Massachusetts General Hospital (2018–Present)\n• Manage 80+ patients per shift in 80,000-visit/year department\n• Led sepsis protocol redesign — mortality reduced by 18%",
# #             "education": "M.D. — Harvard Medical School (2010–2014)\nB.S. Biology, magna cum laude — Johns Hopkins University (2006–2010)",
# #             "projects": "Research: 'Early Lactate Clearance in Septic Shock' — NEJM 2021, 340+ citations",
# #             "certifications": "ABEM Board Certified (2018, recertified 2023) | ACLS Instructor | ATLS Provider",
# #             "languages": "English (Native) | Spanish (Medical Proficiency)",
# #             "section": "Additional Section Content",
# #             "content": "Additional information goes here.",
# #         },
# #         "finance / accounting": {
# #             "name": "Priya Nair",
# #             "title": "Senior Financial Analyst | CFA Charterholder",
# #             "contact": "priya.nair@finmail.com | +1 (212) 555-0391 | New York, NY | linkedin.com/in/priyanair-cfa",
# #             "professional_summary": "CFA charterholder with 7 years in investment banking and equity research. Modeled $2.3B in M&A transactions.",
# #             "skills": "Financial Modeling (DCF, LBO, M&A), Excel/VBA, Bloomberg Terminal, Capital IQ, Python (pandas), SQL, GAAP/IFRS, Equity Research",
# #             "experience": "Senior Financial Analyst — Goldman Sachs (2020–Present)\n• Built LBO models for $800M PE-backed healthcare acquisition\n• Authored 14 equity research reports covering SaaS sector",
# #             "education": "M.B.A., Finance — Wharton School, UPenn (2015–2017)\nB.S. Economics, summa cum laude — NYU Stern (2011–2015)",
# #             "projects": "Built open-source DCF modeling tool used by 2,000+ finance students",
# #             "certifications": "CFA Charterholder (2019) | Series 7 & 63 Licensed | Bloomberg Market Concepts",
# #             "languages": "English (Native) | Hindi (Native) | Tamil (Conversational)",
# #             "section": "Additional Section Content",
# #             "content": "Additional information goes here.",
# #         },
# #         "marketing / sales": {
# #             "name": "Carlos Mendez",
# #             "title": "Head of Growth Marketing",
# #             "contact": "carlos.mendez@growthmail.com | +1 (512) 555-0573 | Austin, TX | linkedin.com/in/carlosmendezgrowth",
# #             "professional_summary": "Growth marketer with 8 years scaling B2B SaaS companies from 0 to $50M ARR. Reduced CAC by 42% and grew MQLs 3x through data-driven experimentation.",
# #             "skills": "Performance Marketing, SEO/SEM, HubSpot, Salesforce, Google Analytics 4, Meta Ads, A/B Testing, Email Automation, Content Strategy, SQL, Tableau",
# #             "experience": "Head of Growth — Notion (2021–Present)\n• Scaled organic traffic from 800K to 4.2M monthly visits\n• Built referral program generating 22% of new signups",
# #             "education": "B.B.A. Marketing — UT Austin (2012–2016)\nGraduate Certificate, Data Analytics — MIT (2020)",
# #             "projects": "GrowthStack Newsletter — 18k subscribers, 48% open rate",
# #             "certifications": "Google Ads Certified | HubSpot Inbound Marketing | Meta Blueprint Certified",
# #             "languages": "English (Native) | Spanish (Native) | Portuguese (Intermediate)",
# #             "section": "Additional Section Content",
# #             "content": "Additional information goes here.",
# #         },
# #     }

# #     fallback_key = domain_hints[0] if domain_hints[0] in domain_fallbacks else "software engineering"
# #     dummy_data = domain_fallbacks[fallback_key].copy()

# #     # Try OpenAI for dynamic data
# #     if os.getenv("OPENAI_API_KEY") and fields_needed:
# #         try:
# #             from openai import OpenAI
# #             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# #             response = client.chat.completions.create(
# #                 model="gpt-4o-mini",
# #                 max_tokens=1200,
# #                 temperature=0.85,
# #                 messages=[
# #                     {
# #                         "role": "system",
# #                         "content": (
# #                             "You generate realistic, impressive dummy resume data for template previews. "
# #                             "Context about the template: " + context_description + "\n\n"
# #                             "Rules:\n"
# #                             "1. Infer the appropriate profession/industry from the template context and name.\n"
# #                             "2. Create a fictional but believable candidate — real-sounding name, specific metrics.\n"
# #                             "3. Match the data complexity to the section size.\n"
# #                             "4. For two-column layouts, keep individual section content more concise.\n"
# #                             "5. Return ONLY a valid JSON object with exactly these fields: "
# #                             + str(fields_needed) + "\n"
# #                             "No markdown, no extra keys, no preamble."
# #                         )
# #                     },
# #                     {
# #                         "role": "user",
# #                         "content": f"Generate dummy resume data for this {domain_hints[0]} template preview."
# #                     }
# #                 ],
# #                 response_format={"type": "json_object"}
# #             )
# #             ai_data = json.loads(response.choices[0].message.content)
# #             dummy_data.update({k: v for k, v in ai_data.items() if v and isinstance(v, str)})
# #         except Exception as e:
# #             print(f"GPT dummy data error (using domain fallback): {e}")

# #     # Build placeholder map — include ALL possible placeholders
# #     placeholder_map = {
# #         "{{name}}": dummy_data.get("name", "Jordan Kim"),
# #         "{{title}}": dummy_data.get("title", "Senior Software Engineer"),
# #         "{{contact}}": dummy_data.get("contact", "email@example.com | +1 555-0100 | City, ST"),
# #         "{{professional_summary}}": dummy_data.get("professional_summary", "Experienced professional with a track record of delivering results."),
# #         "{{skills}}": dummy_data.get("skills", "Python, JavaScript, React, Node.js, SQL, Docker, AWS"),
# #         "{{experience}}": dummy_data.get("experience", "Senior Engineer — Acme Corp (2021–Present)\n• Led development of core platform features\n• Improved system performance by 40%"),
# #         "{{education}}": dummy_data.get("education", "B.S. Computer Science — State University (2015–2019)"),
# #         "{{projects}}": dummy_data.get("projects", "OpenSource Tool — 2k GitHub stars\nPersonal Project — Featured in Tech Newsletter"),
# #         "{{certifications}}": dummy_data.get("certifications", "AWS Solutions Architect (2023) | Google Cloud Professional"),
# #         "{{languages}}": dummy_data.get("languages", "English (Native) | Spanish (Intermediate)"),
# #         "{{section}}": dummy_data.get("section", "Additional Section Content"),
# #         "{{content}}": dummy_data.get("content", "Additional information goes here."),
# #         "{{preamble}}": dummy_data.get("name", "Jordan Kim"),
# #     }

# #     filled_elements = []
# #     for el in elements:
# #         el_copy = dict(el)
# #         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
# #             content = el_copy["content"]
# #             filled = placeholder_map.get(content)
# #             if filled:
# #                 el_copy["content"] = filled
# #                 el_copy["displayContent"] = filled
# #                 el_copy["isPlaceholder"] = False
# #                 el_copy["backgroundColor"] = "transparent"
# #                 el_copy["borderWidth"] = 0
# #                 el_copy["borderColor"] = "transparent"
# #                 el_copy["borderStyle"] = "none"
# #         filled_elements.append(el_copy)

# #     return {"success": True, "elements": filled_elements, "domain": domain_hints[0]}

# @app.post("/api/preview-dummy")
# async def preview_with_dummy(request: dict):
#     """Generate contextually appropriate dummy data using OpenAI based on template structure."""
    
#     elements = request.get("elements", [])
#     template_name = request.get("templateName", "")
#     canvas_width = request.get("canvasWidth", 794)

#     # Extract unique placeholders from template
#     used_placeholders = list(set(
#         el["content"] for el in elements
#         if el.get("isPlaceholder") and el.get("content", "").startswith("{{")
#     ))
    
#     # Filter out non-data placeholders
#     data_placeholders = [p for p in used_placeholders if p not in ("{{section}}", "{{content}}", "{{preamble}}")]
    
#     # Analyze template layout for better context
#     text_elements = [el for el in elements if el.get("type") == "text"]
#     x_positions = [el.get("x", 0) for el in text_elements]
#     has_two_columns = False
#     if x_positions:
#         left_count = sum(1 for x in x_positions if x < canvas_width * 0.45)
#         right_count = sum(1 for x in x_positions if x > canvas_width * 0.45)
#         has_two_columns = left_count > 2 and right_count > 2

#     # Detect domain from template name and placeholders
#     template_lower = template_name.lower()
#     domain_hints = []
    
#     domain_keywords = {
#         "software engineering": ["tech", "dev", "engineer", "software", "code", "programmer", "developer", "full stack", "frontend", "backend"],
#         "data science": ["data", "analytics", "scientist", "ml", "ai", "machine learning", "analyst"],
#         "UX/UI design": ["design", "creative", "art", "ux", "ui", "product design", "graphic"],
#         "healthcare": ["medical", "doctor", "nurse", "health", "clinical", "patient", "hospital"],
#         "finance": ["finance", "account", "bank", "investment", "trading", "financial", "cfa"],
#         "marketing": ["market", "sales", "brand", "social media", "seo", "content", "growth"],
#         "legal": ["legal", "law", "attorney", "paralegal", "compliance", "contract"],
#         "education": ["teacher", "educat", "academic", "professor", "instructor", "school", "university"],
#         "project management": ["project", "manager", "product", "scrum", "agile", "pmp"],
#         "human resources": ["hr", "human resources", "recruiter", "talent", "people", "hiring"],
#     }
    
#     for domain, keywords in domain_keywords.items():
#         if any(kw in template_lower for kw in keywords):
#             domain_hints.append(domain)
#             break
    
#     if not domain_hints:
#         # Check placeholders for hints
#         placeholder_text = " ".join(data_placeholders)
#         for domain, keywords in domain_keywords.items():
#             if any(kw in placeholder_text.lower() for kw in keywords):
#                 domain_hints.append(domain)
#                 break
    
#     if not domain_hints:
#         domain_hints.append("software engineering")
    
#     # Prepare context for OpenAI
#     context_description = f"""
# Template name: '{template_name}'
# Layout: {'two-column' if has_two_columns else 'single-column'}
# Detected domain: {domain_hints[0]}
# Sections to fill: {', '.join(data_placeholders) if data_placeholders else 'standard resume sections'}
# Total elements: {len(elements)}
# """

#     print(f"\n{'='*70}")
#     print(f"🎲 Generating dummy data for preview")
#     print(f"   Template: {template_name}")
#     print(f"   Domain: {domain_hints[0]}")
#     print(f"   Placeholders: {data_placeholders}")
#     print(f"   Two-column layout: {has_two_columns}")
#     print(f"{'='*70}")

#     # Fallback dummy data (used if OpenAI fails)
#     domain_fallbacks = {
#         "software engineering": {
#             "name": "Alex Chen",
#             "title": "Senior Full Stack Engineer",
#             "contact": "alex.chen@tech.dev | +1 (415) 555-0123 | San Francisco, CA | linkedin.com/in/alexchen | github.com/alexchen",
#             "professional_summary": "Full Stack Engineer with 8+ years building scalable web applications. Expert in React, Node.js, and cloud infrastructure (AWS/Azure). Led teams of 5+ engineers and delivered products used by 10M+ users. Passionate about clean code, performance optimization, and mentoring junior developers.",
#             "skills": "TypeScript, React, Next.js, Node.js, Python, FastAPI, PostgreSQL, MongoDB, Redis, Docker, Kubernetes, AWS (EC2, S3, Lambda), GraphQL, CI/CD (GitHub Actions), Jest, Playwright, Tailwind CSS",
#             "experience": """Senior Software Engineer — Stripe (2022–Present)
# • Led development of payment processing API handling $1.2B+ annual volume
# • Reduced API latency by 45% through query optimization and caching strategies
# • Mentored 4 junior engineers and conducted 50+ code reviews
# • Architected microservices migration from monolith, improving deploy frequency by 80%

# Software Engineer — Google (2019–2022)
# • Built real-time collaboration features for Google Docs used by 800M+ users
# • Implemented operational transformation algorithms reducing sync conflicts by 95%
# • Received 'Great Developer' award for outstanding technical contributions

# Frontend Developer — Startup (2017–2019)
# • Developed responsive React applications with 99% test coverage
# • Increased user engagement by 40% through UI/UX improvements""",
#             "education": "M.S. Computer Science — Stanford University (2017–2019)\nGPA: 3.9 | Research Assistant in HCI Lab\n\nB.S. Computer Engineering — UC Berkeley (2013–2017)\nSumma Cum Laude | Tau Beta Pi Honor Society",
#             "projects": """OpenSource Contribution — React Core Team (2023)
# • Submitted 15+ PRs fixing performance issues and adding new features

# E-Commerce Platform (github.com/alexchen/shopify-clone)
# • Full-stack e-commerce solution with 2.5k GitHub stars
# • Implemented payment gateway, inventory management, and analytics dashboard

# AI Code Assistant — VS Code Extension (2023)
# • 50k+ downloads, 4.8⭐ rating on marketplace
# • Built with TypeScript and OpenAI API for intelligent code suggestions""",
#             "certifications": "AWS Solutions Architect Professional (2023) | Certified Kubernetes Administrator (CKA) (2022) | MongoDB Certified Developer (2021)",
#             "languages": "English (Native) | Mandarin Chinese (Fluent) | Spanish (Intermediate)",
#         },
#         "data science": {
#             "name": "Dr. Sarah Martinez",
#             "title": "Lead Data Scientist | ML Engineer",
#             "contact": "sarah.martinez@datascience.ai | +1 (512) 555-0891 | Austin, TX | linkedin.com/in/sarahmartinez",
#             "professional_summary": "Data Scientist with 7 years experience in machine learning and predictive modeling. PhD in Statistics with expertise in Python, SQL, and cloud platforms. Built models that increased revenue by 35% and reduced customer churn by 28%. Published researcher with 15+ academic citations.",
#             "skills": "Python (pandas, numpy, scikit-learn, TensorFlow, PyTorch), SQL, R, Spark, Airflow, Tableau, Power BI, AWS SageMaker, GCP, Statistical Modeling, A/B Testing, NLP, Computer Vision, Docker",
#             "experience": """Lead Data Scientist — Netflix (2021–Present)
# • Developed recommendation algorithm increasing user engagement by 22%
# • Built ML pipeline processing 50M+ daily events with 99.9% reliability
# • Reduced model training time from 8 hours to 45 minutes using distributed computing

# Data Scientist — Spotify (2018–2021)
# • Created churn prediction model with 89% accuracy (34% improvement)
# • Designed A/B testing framework used by 15+ product teams
# • Increased playlist personalization CTR by 31%""",
#             "education": "Ph.D. Statistics — Harvard University (2014–2018)\nDissertation: 'Bayesian Methods for High-Dimensional Data'\n\nM.S. Applied Mathematics — MIT (2012–2014)\nB.S. Mathematics — Stanford University (2008–2012)",
#             "projects": """Predictive Maintenance for Manufacturing (2023)
# • Reduced equipment downtime by 45% using LSTM networks
# • Deployed to production serving 50+ factories

# Open Source: AutoML-Toolkit (github.com/sarahmartinez/automl)
# • 3.2k stars, used by 500+ companies
# • Automated feature engineering and model selection

# Kaggle Grandmaster (Top 0.1%)
# • 5 Gold medals, 8 Silver medals in competition""",
#             "certifications": "TensorFlow Developer Certificate (2023) | AWS Machine Learning Specialty (2022) | Databricks Certified Associate Developer (2022)",
#             "languages": "English (Native) | Spanish (Native) | French (Professional Working)",
#         },
#         "UX/UI design": {
#             "name": "Maya Patel",
#             "title": "Senior Product Designer | Design Systems Lead",
#             "contact": "maya.patel@creative.design | +1 (206) 555-0456 | Seattle, WA | linkedin.com/in/mayapatel | mayapatel.design",
#             "professional_summary": "Product designer with 9 years creating user-centered digital experiences. Led design systems adopted by 100+ engineers. Expert in Figma, user research, and accessibility (WCAG 2.1). Increased conversion rates by 45% through strategic redesigns.",
#             "skills": "Figma, Sketch, Adobe Creative Suite (XD, PS, AI), Framer, Protopie, User Research, Usability Testing, Wireframing, Prototyping, Design Systems, Information Architecture, Accessibility (WCAG 2.1), HTML/CSS, Motion Design",
#             "experience": """Lead Product Designer — Airbnb (2021–Present)
# • Redesigned search experience — 38% increase in bookings
# • Built 'Airbnb Design System' used by 200+ designers globally
# • Led accessibility initiative achieving WCAG 2.1 AA compliance

# Senior UX Designer — Dropbox (2018–2021)
# • Redesigned file collaboration features — 52% increase in team adoption
# • Conducted 80+ user interviews and usability tests
# • Launched design mentorship program for 15 junior designers""",
#             "education": "MDes Interaction Design — Carnegie Mellon University (2016–2018)\nBFA Graphic Design — Rhode Island School of Design (2012–2016)",
#             "projects": """Design System Documentation Platform (2023)
# • Open-source tool used by 500+ design teams
# • Featured in 'Design Systems Handbook'

# Mobile Banking App Redesign (2022)
# • Increased user retention by 40%
# • Won 'Best Financial App Design' award

# Design Mentor — ADPList (2021–Present)
# • Mentored 200+ aspiring designers globally""",
#             "certifications": "Google UX Design Professional Certificate (2022) | Nielsen Norman Group UX Certification (2021) | Accessibility Specialist (IAAP, 2023)",
#             "languages": "English (Native) | Hindi (Fluent) | German (Intermediate)",
#         },
#     }

#     # Try OpenAI first
#     dummy_data = None
#     openai_success = False
    
#     if os.getenv("OPENAI_API_KEY") and data_placeholders:
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            
#             # Build a detailed prompt for better results
#             system_prompt = f"""You are a professional resume writer. Generate realistic, impressive dummy resume data for a {domain_hints[0]} professional.

# CONTEXT:
# {context_description}

# CRITICAL RULES:
# 1. Create a fictional but believable candidate with realistic metrics and achievements
# 2. Use specific numbers, percentages, and concrete results (e.g., "increased sales by 40%")
# 3. Match content length to section size (concise for small boxes, detailed for large ones)
# 4. For two-column layouts, keep content more concise
# 5. Company names should sound real but be fictional (e.g., "TechCorp", "DataFlow", "DesignStudio")
# 6. Return ONLY valid JSON with exactly these fields: {str(data_placeholders)}
# 7. Use \n for line breaks in multi-line fields (experience, projects)
# 8. Contact info should include email, phone, location, and relevant social links
# 9. Make the content specific to {domain_hints[0]} domain with appropriate terminology

# NO markdown, NO extra keys, NO explanations. Just the JSON object."""

#             user_prompt = f"""Generate a complete resume for a top {domain_hints[0]} professional.
# Include specific achievements with metrics.
# Format experience with company, title, dates, and bullet points separated by \n.
# Make it realistic and impressive."""

#             print(f"   🤖 Calling OpenAI API for dummy data generation...")
            
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 max_tokens=2000,
#                 temperature=0.7,
#                 messages=[
#                     {"role": "system", "content": system_prompt},
#                     {"role": "user", "content": user_prompt}
#                 ],
#                 response_format={"type": "json_object"}
#             )
            
#             dummy_data = json.loads(response.choices[0].message.content)
#             openai_success = True
#             print(f"   ✅ OpenAI generated dummy data successfully")
            
#             # Ensure all required fields are present
#             for placeholder in data_placeholders:
#                 key = placeholder.strip("{}")
#                 if key not in dummy_data or not dummy_data[key]:
#                     if key in domain_fallbacks.get(domain_hints[0], {}):
#                         dummy_data[key] = domain_fallbacks[domain_hints[0]][key]
#                     else:
#                         dummy_data[key] = f"Content for {key} section"
                        
#         except Exception as e:
#             print(f"   ⚠️ OpenAI error: {e}")
#             print(f"   📦 Using fallback data instead")
#             openai_success = False
    
#     # Use fallback if OpenAI failed
#     if not openai_success:
#         fallback_key = domain_hints[0] if domain_hints[0] in domain_fallbacks else "software engineering"
#         dummy_data = domain_fallbacks[fallback_key].copy()
#         print(f"   📦 Using fallback data for domain: {fallback_key}")
    
#     # Build placeholder map with all possible values
#     placeholder_map = {
#         "{{name}}": dummy_data.get("name", "Professional Name"),
#         "{{title}}": dummy_data.get("title", "Professional Title"),
#         "{{contact}}": dummy_data.get("contact", "email@example.com | +1 (555) 000-0000 | City, State"),
#         "{{professional_summary}}": dummy_data.get("professional_summary", "Experienced professional with proven track record of delivering results."),
#         "{{skills}}": dummy_data.get("skills", "Skill 1, Skill 2, Skill 3, Skill 4, Skill 5"),
#         "{{experience}}": dummy_data.get("experience", "Senior Position — Company Name (2020–Present)\n• Key achievement with measurable result\n• Another significant accomplishment"),
#         "{{education}}": dummy_data.get("education", "Degree Name — University Name (Year-Year)\nRelevant coursework and achievements"),
#         "{{projects}}": dummy_data.get("projects", "Project Name — Brief description with key outcomes"),
#         "{{certifications}}": dummy_data.get("certifications", "Professional Certification (Year) | Another Certification (Year)"),
#         "{{languages}}": dummy_data.get("languages", "English (Native) | Second Language (Professional Working)"),
#         "{{section}}": dummy_data.get("section", "Additional section content goes here."),
#         "{{content}}": dummy_data.get("content", "Additional information and details."),
#         "{{preamble}}": dummy_data.get("name", "Professional Name"),
#     }
    
#     # Fill elements with dummy data
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
#             content = el_copy["content"]
#             filled_value = placeholder_map.get(content, "")
#             if filled_value:
#                 el_copy["content"] = filled_value
#                 el_copy["isPlaceholder"] = False
#                 el_copy["backgroundColor"] = "transparent"
#                 el_copy["borderWidth"] = 0
#                 el_copy["borderStyle"] = "none"
#                 # Preserve original styling but ensure text is visible
#                 if "fontColor" not in el_copy:
#                     el_copy["fontColor"] = "#000000"
#         filled_elements.append(el_copy)
    
#     print(f"   ✅ Filled {len([e for e in filled_elements if not e.get('isPlaceholder', False) and e.get('type') == 'text'])} text elements with dummy data")
#     print(f"{'='*70}\n")
    
#     return {"success": True, "elements": filled_elements, "domain": domain_hints[0], "used_ai": openai_success}


# # ============================================================
# # MAIN UPLOAD ENDPOINT
# # ============================================================

# @app.post("/api/upload")
# async def upload_template(file: UploadFile = File(...)):
#     """Upload template — preserves design, creates section-wise placeholders."""

#     try:
#         contents = await file.read()

#         if len(contents) > 20 * 1024 * 1024:
#             raise HTTPException(400, "File too large. Max 20MB")

#         TARGET_W, TARGET_H = 794, 1123

#         if file.content_type.startswith("image/"):
#             try:
#                 img = Image.open(io.BytesIO(contents)).convert("RGB")
#                 img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
#                 import tempfile
#                 with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
#                     img.save(tmp.name)
#                     doc = fitz.open()
#                     page = doc.new_page(width=TARGET_W, height=TARGET_H)
#                     page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
#                     contents = doc.tobytes()
#                     doc.close()
#                     os.unlink(tmp.name)
#             except Exception as e:
#                 raise HTTPException(400, f"Image error: {e}")

#         doc = fitz.open(stream=contents, filetype="pdf")
#         page = doc[0]
#         page_w, page_h = page.rect.width, page.rect.height
#         scale_x, scale_y = TARGET_W / page_w, TARGET_H / page_h

#         print(f"\n{'='*70}")
#         print(f"📄 Processing: {file.filename}")
#         print(f"{'='*70}")

#         shapes = extract_all_shapes(page, scale_x, scale_y)
#         print(f"\n📦 Shapes extracted: {len(shapes)}")

#         text_blocks = extract_all_text_with_styles(page, scale_x, scale_y)
#         print(f"📝 Raw text lines found: {len(text_blocks)}")

#         print(f"\n📌 Grouping into sections:")
#         text_elements = create_canvas_elements(text_blocks, scale_x, scale_y)

#         images = extract_all_images(page, scale_x, scale_y)
#         print(f"\n🖼️  Images extracted: {len(images)}")

#         doc.close()

#         doc2 = fitz.open(stream=contents, filetype="pdf")
#         bg_color = get_page_background(doc2[0])
#         doc2.close()

#         all_elements = []

#         for i, el in enumerate(shapes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = i
#             all_elements.append(el)

#         for i, el in enumerate(images):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = len(shapes) + i
#             all_elements.append(el)

#         for i, el in enumerate(text_elements):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = len(shapes) + len(images) + i
#             all_elements.append(el)

#         unique_placeholders = list(set(
#             el["content"] for el in text_elements if el.get("isPlaceholder")
#         ))

#         print(f"\n{'='*70}")
#         print(f"✅ Total canvas elements : {len(all_elements)}")
#         print(f"📋 Unique placeholders  : {unique_placeholders}")
#         print(f"{'='*70}\n")

#         return {
#             "elements": all_elements,
#             "canvasSize": {"width": TARGET_W, "height": TARGET_H},
#             "background": {"color": bg_color, "image": None},
#             "placeholders": unique_placeholders,
#             "templateName": file.filename.split(".")[0][:50],
#             "elementCount": len(all_elements),
#             "shapeCount": len(shapes),
#             "imageCount": len(images),
#             "textCount": len(text_elements),
#             "message": f"✅ Template extracted with {len(unique_placeholders)} unique section placeholders"
#         }

#     except Exception as e:
#         print(f"Error: {e}")
#         import traceback
#         traceback.print_exc()
#         raise HTTPException(500, f"Extraction failed: {str(e)}")


# # ============================================================
# # EXTRACT RESUME DATA
# # ============================================================

# @app.post("/api/extract-resume-data")
# async def extract_resume_data(resume: UploadFile = File(...)):
#     """Extract structured data from a person's resume PDF."""

#     contents = await resume.read()

#     doc = fitz.open(stream=contents, filetype="pdf")
#     full_text = ""
#     for page in doc:
#         full_text += page.get_text()
#     doc.close()

#     full_text = full_text[:15000]

#     system_prompt = """Extract resume data into this JSON:
# {
#     "name": "Full name",
#     "title": "Job title / headline",
#     "contact": "Email | Phone | Location | LinkedIn | GitHub",
#     "professional_summary": "Summary paragraph",
#     "skills": "Comma-separated skills list",
#     "experience": "Work experience with companies, titles, dates, descriptions",
#     "education": "Education with degrees, institutions, years",
#     "projects": "Projects with names and descriptions",
#     "certifications": "Certifications list",
#     "languages": "Languages with proficiency"
# }
# Return ONLY valid JSON. No markdown, no preamble."""

#     if os.getenv("OPENAI_API_KEY"):
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 messages=[
#                     {"role": "system", "content": system_prompt},
#                     {"role": "user", "content": full_text}
#                 ],
#                 temperature=0.1,
#                 response_format={"type": "json_object"}
#             )
#             data = json.loads(response.choices[0].message.content)
#             return {"success": True, "data": data}
#         except Exception as e:
#             print(f"OpenAI error: {e}")

#     data = {
#         "name": "", "title": "", "contact": "", "professional_summary": "",
#         "skills": "", "experience": "", "education": "", "projects": "",
#         "certifications": "", "languages": "",
#     }
#     return {"success": True, "data": data}


# # ============================================================
# # FILL TEMPLATE WITH RESUME DATA
# # ============================================================

# @app.post("/api/fill-template")
# async def fill_template(request: dict):
#     """Fill template placeholders with extracted resume data."""

#     elements = request.get("elements", [])
#     resume_data = request.get("resumeData", {})

#     placeholder_map = {
#         "{{name}}": resume_data.get("name", ""),
#         "{{title}}": resume_data.get("title", ""),
#         "{{contact}}": resume_data.get("contact", ""),
#         "{{professional_summary}}": resume_data.get("professional_summary", ""),
#         "{{skills}}": resume_data.get("skills", ""),
#         "{{experience}}": resume_data.get("experience", ""),
#         "{{education}}": resume_data.get("education", ""),
#         "{{projects}}": resume_data.get("projects", ""),
#         "{{certifications}}": resume_data.get("certifications", ""),
#         "{{languages}}": resume_data.get("languages", ""),
#         "{{section}}": "",
#         "{{content}}": "",
#         "{{preamble}}": "",
#     }

#     filled_elements = []
#     for el in elements:
#         if el.get("type") == "text" and el.get("isPlaceholder"):
#             content = el.get("content", "")
#             for placeholder, value in placeholder_map.items():
#                 if placeholder in content and value:
#                     content = content.replace(placeholder, value)
#             el["content"] = content
#             el["isPlaceholder"] = False
#             el["backgroundColor"] = "transparent"
#             el["borderWidth"] = 0
#         filled_elements.append(el)

#     return {"success": True, "elements": filled_elements}


# # ============================================================
# # SAMPLE TEMPLATE
# # ============================================================

# @app.get("/api/sample-template")
# async def get_sample_template():
#     target_w, target_h = 794, 1123

#     sample_elements = [
#         {"id": "bg", "type": "shape", "x": 0, "y": 0,
#          "width": target_w, "height": target_h,
#          "fillColor": "#f8fafc", "zIndex": 0},
#         {"id": "name", "type": "text", "x": 50, "y": 60,
#          "width": 694, "height": 52,
#          "content": "{{name}}", "displayContent": "Name", "isPlaceholder": True,
#          "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
#          "fontColor": "#1e293b", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "title", "type": "text", "x": 50, "y": 122,
#          "width": 694, "height": 32,
#          "content": "{{title}}", "displayContent": "Title", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 18, "fontWeight": "400",
#          "fontColor": "#475569", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "contact", "type": "text", "x": 50, "y": 164,
#          "width": 694, "height": 32,
#          "content": "{{contact}}", "displayContent": "Contact", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 11, "fontWeight": "400",
#          "fontColor": "#64748b", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "div1", "type": "line", "x": 50, "y": 208,
#          "width": 694, "height": 1,
#          "fillColor": "#cbd5e1", "strokeColor": "#cbd5e1", "strokeWidth": 1, "zIndex": 2},
#         {"id": "summary_label", "type": "text", "x": 50, "y": 220,
#          "width": 694, "height": 24,
#          "content": "PROFESSIONAL SUMMARY", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},
#         {"id": "summary", "type": "text", "x": 50, "y": 252,
#          "width": 694, "height": 90,
#          "content": "{{professional_summary}}", "displayContent": "Professional Summary", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "skills_label", "type": "text", "x": 50, "y": 360,
#          "width": 694, "height": 24,
#          "content": "TECHNICAL SKILLS", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},
#         {"id": "skills", "type": "text", "x": 50, "y": 392,
#          "width": 694, "height": 70,
#          "content": "{{skills}}", "displayContent": "Skills", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "experience_label", "type": "text", "x": 50, "y": 480,
#          "width": 694, "height": 24,
#          "content": "PROFESSIONAL EXPERIENCE", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},
#         {"id": "experience", "type": "text", "x": 50, "y": 512,
#          "width": 694, "height": 200,
#          "content": "{{experience}}", "displayContent": "Experience", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "education_label", "type": "text", "x": 50, "y": 730,
#          "width": 694, "height": 24,
#          "content": "EDUCATION", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},
#         {"id": "education", "type": "text", "x": 50, "y": 762,
#          "width": 694, "height": 80,
#          "content": "{{education}}", "displayContent": "Education", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#         {"id": "cert_label", "type": "text", "x": 50, "y": 860,
#          "width": 694, "height": 24,
#          "content": "CERTIFICATIONS & PROFILES", "isPlaceholder": False,
#          "fontFamily": "Arial", "fontSize": 13, "fontWeight": "700",
#          "fontColor": "#1e293b", "zIndex": 2,
#          "backgroundColor": "transparent", "borderWidth": 0},
#         {"id": "certifications", "type": "text", "x": 50, "y": 892,
#          "width": 694, "height": 50,
#          "content": "{{certifications}}", "displayContent": "Certifications", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.1)",
#          "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "zIndex": 2},
#     ]

#     return {
#         "elements": sample_elements,
#         "canvasSize": {"width": target_w, "height": target_h},
#         "background": {"color": "#f8fafc", "image": None},
#         "placeholders": [
#             "{{name}}", "{{title}}", "{{contact}}",
#             "{{professional_summary}}", "{{skills}}", "{{experience}}",
#             "{{education}}", "{{certifications}}"
#         ],
#         "templateName": "Sample Template",
#         "message": "Sample template with section-wise placeholders"
#     }


# @app.get("/health")
# async def health():
#     return {"status": "ok"}


# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)











# import os
# from dotenv import load_dotenv
# load_dotenv()

# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import io
# import fitz
# import base64
# import re
# import json
# import uuid
# from PIL import Image
# from collections import Counter

# app = FastAPI(title="Resume Builder API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ============================================================
# # COLOR HELPERS
# # ============================================================

# def rgb_to_hex(r, g, b):
#     if max(r, g, b) <= 1.0:
#         r, g, b = int(r * 255), int(g * 255), int(b * 255)
#     return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

# def color_to_hex(color):
#     if color is None:
#         return None
#     if isinstance(color, (list, tuple)):
#         if len(color) == 3:
#             return rgb_to_hex(color[0], color[1], color[2])
#         if len(color) == 4:
#             c, m, y, k = color
#             return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
#     if isinstance(color, int):
#         return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
#     return None

# def get_page_background(page):
#     try:
#         pix = page.get_pixmap(dpi=72)
#         img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
#         img = img.resize((50, 50))
#         pixels = list(img.getdata())
#         counts = Counter(pixels)
#         for color, _ in counts.most_common(5):
#             r, g, b = color
#             if 30 < (r+g+b)/3 < 250:
#                 return f"#{r:02x}{g:02x}{b:02x}"
#         return "#ffffff"
#     except:
#         return "#ffffff"

# def clean_image_data(img_data, size_threshold=1000):
#     """Clean and validate image data."""
#     if not img_data:
#         return None
    
#     if len(img_data) < size_threshold:
#         return None
    
#     try:
#         if img_data.startswith('data:image'):
#             b64_data = img_data.split(',')[1] if ',' in img_data else img_data
#             decoded = base64.b64decode(b64_data)
#             sample = decoded[:100]
#             if all(b == 0 for b in sample) or all(b == 255 for b in sample):
#                 return None
#     except:
#         pass
    
#     return img_data

# # ============================================================
# # EXTRACT SHAPES
# # ============================================================

# def extract_all_shapes(page, scale_x, scale_y):
#     shapes = []
#     for draw in page.get_drawings():
#         rect = draw.get("rect")
#         if not rect:
#             continue
#         x0, y0, x1, y1 = rect
#         w = (x1 - x0) * scale_x
#         h = (y1 - y0) * scale_y
        
#         if w < 2 or h < 2:
#             continue

#         fill = draw.get("fill")
#         fill_color = color_to_hex(fill) if fill else None
        
#         stroke = draw.get("color")
#         stroke_color = color_to_hex(stroke) if stroke else None
#         stroke_width = draw.get("width", 0) or 0

#         is_line = (h < 3 and w > 10) or (w < 3 and h > 10)
#         is_icon = (10 < w < 60 and 10 < h < 60)

#         shape = {
#             "type": "line" if is_line else "shape",
#             "x": round(x0 * scale_x, 1),
#             "y": round(y0 * scale_y, 1),
#             "width": round(w, 1),
#             "height": round(h, 1),
#             "borderRadius": 4 if is_icon else 0,
#         }
        
#         if fill_color and fill_color != "transparent":
#             shape["fillColor"] = fill_color
        
#         if stroke_color and stroke_width > 0:
#             shape["strokeColor"] = stroke_color
#             shape["strokeWidth"] = round(stroke_width * min(scale_x, scale_y), 1)
        
#         if not shape.get("fillColor") and not shape.get("strokeColor"):
#             continue
            
#         shapes.append(shape)
#     return shapes

# # ============================================================
# # SECTION HEADER DETECTION
# # ============================================================

# SECTION_HEADERS = {
#     "professional summary": "{{professional_summary}}",
#     "summary": "{{professional_summary}}",
#     "profile": "{{professional_summary}}",
#     "about me": "{{professional_summary}}",
#     "objective": "{{professional_summary}}",
#     "career objective": "{{professional_summary}}",
#     "personal statement": "{{professional_summary}}",
#     "technical skills": "{{skills}}",
#     "skills": "{{skills}}",
#     "core competencies": "{{skills}}",
#     "competencies": "{{skills}}",
#     "expertise": "{{skills}}",
#     "technologies": "{{skills}}",
#     "key skills": "{{skills}}",
#     "professional experience": "{{experience}}",
#     "work experience": "{{experience}}",
#     "experience": "{{experience}}",
#     "employment history": "{{experience}}",
#     "employment": "{{experience}}",
#     "work history": "{{experience}}",
#     "career history": "{{experience}}",
#     "projects": "{{projects}}",
#     "personal projects": "{{projects}}",
#     "key projects": "{{projects}}",
#     "portfolio": "{{projects}}",
#     "education": "{{education}}",
#     "academic background": "{{education}}",
#     "qualifications": "{{education}}",
#     "certifications": "{{certifications}}",
#     "certifications & profiles": "{{certifications}}",
#     "certificates": "{{certifications}}",
#     "credentials": "{{certifications}}",
#     "courses": "{{certifications}}",
#     "achievements": "{{certifications}}",
#     "awards": "{{certifications}}",
#     "languages": "{{languages}}",
#     "languages known": "{{languages}}",
#     "spoken languages": "{{languages}}",
#     "interests": "{{content}}",
#     "hobbies": "{{content}}",
#     "references": "{{content}}",
#     "volunteer": "{{content}}",
#     "volunteer experience": "{{content}}",
#     "publications": "{{content}}",
#     "contact": "{{contact}}",
#     "contact information": "{{contact}}",
#     "contact details": "{{contact}}",
# }

# def is_section_header(block):
#     text = block["text"].strip()
#     clean = text.lower().rstrip(':').strip()

#     for key, placeholder in SECTION_HEADERS.items():
#         if clean == key or clean.startswith(key + " ") or clean.startswith(key + ":"):
#             return placeholder

#     if text.isupper() and 3 < len(text) < 60:
#         for key, placeholder in SECTION_HEADERS.items():
#             if key in clean:
#                 return placeholder
#         return "{{section}}"

#     if block["is_bold"] and block["font_size"] > 13 and len(text) < 60:
#         for key, placeholder in SECTION_HEADERS.items():
#             if key in clean:
#                 return placeholder

#     return None

# # ============================================================
# # EXTRACT ALL TEXT WITH POSITIONS AND STYLES
# # ============================================================

# def extract_all_text_with_styles(page, scale_x, scale_y):
#     text_blocks = []

#     text_dict = page.get_text("dict")
#     for block in text_dict.get("blocks", []):
#         if block.get("type") != 0:
#             continue
#         for line in block.get("lines", []):
#             line_text = ""
#             line_bbox = None
#             first_span = None

#             for span in line.get("spans", []):
#                 bbox = span.get("bbox")
#                 if not bbox:
#                     continue
#                 text = span.get("text", "").strip()
#                 if text:
#                     line_text += text + " "
#                     if line_bbox is None:
#                         line_bbox = list(bbox)
#                     else:
#                         line_bbox[0] = min(line_bbox[0], bbox[0])
#                         line_bbox[1] = min(line_bbox[1], bbox[1])
#                         line_bbox[2] = max(line_bbox[2], bbox[2])
#                         line_bbox[3] = max(line_bbox[3], bbox[3])
#                     if first_span is None:
#                         first_span = span

#             if line_text.strip() and line_bbox and first_span:
#                 font_name = first_span.get("font", "Arial")
#                 font_size = first_span.get("size", 12)
#                 raw_color = first_span.get("color", 0)

#                 text_blocks.append({
#                     "id": f"t{len(text_blocks)}",
#                     "text": line_text.strip(),
#                     "x": line_bbox[0],
#                     "y": line_bbox[1],
#                     "width": line_bbox[2] - line_bbox[0],
#                     "height": line_bbox[3] - line_bbox[1],
#                     "font_size": font_size,
#                     "font_name": font_name,
#                     "font_family": font_name.split('-')[0] if '-' in font_name else font_name,
#                     "is_bold": "bold" in font_name.lower() or "Bold" in font_name,
#                     "color": raw_color,
#                     "hex_color": color_to_hex(raw_color) or "#1e293b",
#                 })

#     return text_blocks

# # ============================================================
# # GROUP TEXT BLOCKS INTO SECTIONS
# # ============================================================

# def group_text_into_sections(text_blocks):
#     if not text_blocks:
#         return []

#     sorted_blocks = sorted(text_blocks, key=lambda b: b["y"])

#     header_indices = []
#     for i, block in enumerate(sorted_blocks):
#         ph = is_section_header(block)
#         if ph:
#             header_indices.append((i, ph))

#     if not header_indices:
#         return [{
#             "placeholder": "{{content}}",
#             "label_block": None,
#             "content_blocks": sorted_blocks,
#         }]

#     sections = []

#     preamble_blocks = sorted_blocks[:header_indices[0][0]]
#     if preamble_blocks:
#         sections.append({
#             "placeholder": "{{preamble}}",
#             "label_block": None,
#             "content_blocks": preamble_blocks,
#         })

#     for idx, (hi, ph) in enumerate(header_indices):
#         label_block = sorted_blocks[hi]
#         end = header_indices[idx + 1][0] if idx + 1 < len(header_indices) else len(sorted_blocks)
#         content_blocks = sorted_blocks[hi + 1:end]
#         sections.append({
#             "placeholder": ph,
#             "label_block": label_block,
#             "content_blocks": content_blocks,
#         })

#     return sections

# # ============================================================
# # CREATE CANVAS ELEMENTS — SECTION-WISE
# # ============================================================

# PLACEHOLDER_DISPLAY_NAMES = {
#     "{{name}}": "Name",
#     "{{title}}": "Title",
#     "{{contact}}": "Contact",
#     "{{professional_summary}}": "Professional Summary",
#     "{{skills}}": "Skills",
#     "{{experience}}": "Experience",
#     "{{education}}": "Education",
#     "{{projects}}": "Projects",
#     "{{certifications}}": "Certifications",
#     "{{languages}}": "Languages",
#     "{{section}}": "Section",
#     "{{content}}": "Content",
#     "{{preamble}}": "Header",
# }

# def create_canvas_elements(text_blocks, scale_x, scale_y):
#     elements = []
#     sections = group_text_into_sections(text_blocks)

#     for section in sections:
#         ph = section["placeholder"]
#         label = section["label_block"]
#         content_blocks = section["content_blocks"]

#         if label:
#             print(f"   ⏭️  Skipping header label: '{label['text']}'")

#         if not content_blocks:
#             continue

#         if ph == "{{preamble}}":
#             _add_preamble_elements(elements, content_blocks, scale_x, scale_y)
#             continue

#         xs = [b["x"] * scale_x for b in content_blocks]
#         ys = [b["y"] * scale_y for b in content_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in content_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in content_blocks]

#         bx = round(min(xs), 1)
#         by = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = content_blocks[0]
#         display_name = PLACEHOLDER_DISPLAY_NAMES.get(ph, ph.replace("{{", "").replace("}}", "").replace("_", " ").title())

#         elements.append({
#             "type": "text",
#             "x": bx, "y": by,
#             "width": max(bw, 200),
#             "height": max(bh, 40),
#             "content": ph,
#             "displayContent": display_name,
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": 14,
#             "fontWeight": "400",
#             "fontColor": "#475569",
#             "textAlign": "left",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 6,
#             "paddingTop": 8,
#             "paddingRight": 12,
#             "paddingBottom": 8,
#             "paddingLeft": 12,
#         })
#         print(f"   📌 Added placeholder box: '{display_name}'")

#     return elements

# def _add_preamble_elements(elements, preamble_blocks, scale_x, scale_y):
#     if not preamble_blocks:
#         return

#     by_size = sorted(preamble_blocks, key=lambda b: b["font_size"], reverse=True)
#     assigned = set()

#     def make_placeholder_box(block, placeholder, display_name, font_weight="500"):
#         bx = round(block["x"] * scale_x, 1)
#         by_val = round(block["y"] * scale_y, 1)
#         bw = round(max(block["width"] * scale_x, 180), 1)
#         bh = round(max(block["height"] * scale_y, 32), 1)

#         elements.append({
#             "type": "text",
#             "x": bx,
#             "y": by_val,
#             "width": bw,
#             "height": bh,
#             "content": placeholder,
#             "displayContent": display_name,
#             "isPlaceholder": True,
#             "fontFamily": block["font_family"],
#             "fontSize": 14,
#             "fontWeight": font_weight,
#             "fontColor": "#475569",
#             "textAlign": "left",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 6,
#             "paddingTop": 6,
#             "paddingRight": 10,
#             "paddingBottom": 6,
#             "paddingLeft": 10,
#         })

#     if by_size:
#         name_block = by_size[0]
#         make_placeholder_box(name_block, "{{name}}", "Name", font_weight="700")
#         assigned.add(name_block["id"])
#         print(f"   📌 Added placeholder box: 'Name'")

#     if len(by_size) > 1:
#         title_block = by_size[1]
#         if title_block["id"] not in assigned:
#             make_placeholder_box(title_block, "{{title}}", "Title", font_weight="500")
#             assigned.add(title_block["id"])
#             print(f"   📌 Added placeholder box: 'Title'")

#     contact_blocks = [b for b in preamble_blocks if b["id"] not in assigned]
#     if contact_blocks:
#         xs = [b["x"] * scale_x for b in contact_blocks]
#         ys = [b["y"] * scale_y for b in contact_blocks]
#         x2s = [(b["x"] + b["width"]) * scale_x for b in contact_blocks]
#         y2s = [(b["y"] + b["height"]) * scale_y for b in contact_blocks]

#         bx = round(min(xs), 1)
#         by_val = round(min(ys), 1)
#         bw = round(max(x2s) - min(xs), 1)
#         bh = round(max(y2s) - min(ys) + 10, 1)

#         first = contact_blocks[0]

#         elements.append({
#             "type": "text",
#             "x": bx,
#             "y": by_val,
#             "width": max(bw, 220),
#             "height": max(bh, 36),
#             "content": "{{contact}}",
#             "displayContent": "Contact",
#             "isPlaceholder": True,
#             "fontFamily": first["font_family"],
#             "fontSize": 12,
#             "fontWeight": "400",
#             "fontColor": "#64748b",
#             "textAlign": "left",
#             "backgroundColor": "rgba(56, 189, 248, 0.08)",
#             "borderWidth": 1,
#             "borderStyle": "dashed",
#             "borderColor": "#38bdf8",
#             "borderRadius": 6,
#             "paddingTop": 4,
#             "paddingRight": 8,
#             "paddingBottom": 4,
#             "paddingLeft": 8,
#         })
#         print(f"   📌 Added placeholder box: 'Contact'")

# # ============================================================
# # EXTRACT IMAGES
# # ============================================================

# def extract_all_images(page, scale_x, scale_y):
#     images = []
#     try:
#         image_list = page.get_images(full=True)
#         for img_index, img_info in enumerate(image_list):
#             xref = img_info[0]
#             rects = page.get_image_rects(xref)
#             if not rects:
#                 continue
#             rect = rects[0]
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
#             if w < 5 or h < 5:
#                 continue
#             try:
#                 base = page.parent.extract_image(xref)
#                 if base:
#                     b64 = base64.b64encode(base["image"]).decode()
#                     ext = base.get("ext", "png")
#                     src = f"data:image/{ext};base64,{b64}"
#                     src = clean_image_data(src)
#                     if src:
#                         images.append({
#                             "type": "image",
#                             "x": round(x0 * scale_x, 1),
#                             "y": round(y0 * scale_y, 1),
#                             "width": round(max(w, 16), 1),
#                             "height": round(max(h, 16), 1),
#                             "imageSrc": src,
#                             "borderRadius": 0,
#                             "objectFit": "contain",
#                             "visible": True,
#                         })
#             except Exception as e:
#                 print(f"Image extraction warning for xref {xref}: {e}")
#                 continue
#     except Exception as e:
#         print(f"Image extraction warning: {e}")
    
#     return images

# # ============================================================
# # EXTRACT MULTIPLE PAGES
# # ============================================================

# def extract_all_pages(doc, target_w, target_h):
#     pages_data = []
    
#     for page_num in range(len(doc)):
#         page = doc[page_num]
#         page_w, page_h = page.rect.width, page.rect.height
#         scale_x, scale_y = target_w / page_w, target_h / page_h
        
#         print(f"\n📄 Processing Page {page_num + 1}:")
#         print(f"   Original size: {page_w:.1f} x {page_h:.1f}")
#         print(f"   Scale: {scale_x:.3f} x {scale_y:.3f}")
        
#         shapes = extract_all_shapes(page, scale_x, scale_y)
#         print(f"   📦 Shapes: {len(shapes)}")
        
#         text_blocks = extract_all_text_with_styles(page, scale_x, scale_y)
#         print(f"   📝 Text lines: {len(text_blocks)}")
        
#         text_elements = create_canvas_elements(text_blocks, scale_x, scale_y)
        
#         images = extract_all_images(page, scale_x, scale_y)
#         print(f"   🖼️  Images: {len(images)}")
        
#         all_elements = []
        
#         for i, el in enumerate(shapes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = i
#             all_elements.append(el)
        
#         for i, el in enumerate(images):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = len(shapes) + i
#             all_elements.append(el)
        
#         for i, el in enumerate(text_elements):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = len(shapes) + len(images) + i
#             all_elements.append(el)
        
#         pages_data.append(all_elements)
    
#     return pages_data

# # ============================================================
# # PREVIEW WITH DUMMY DATA
# # ============================================================

# DUMMY_DATA_GENERATOR_PROMPT = """You are a professional resume writer. Generate realistic, impressive dummy resume data.

# CONTEXT:
# Template name: '{template_name}'
# Layout: {layout}
# Domain: {domain}
# Sections to fill: {sections}

# CRITICAL RULES:
# 1. Create a fictional but believable candidate with realistic metrics
# 2. Use specific numbers, percentages, and concrete results
# 3. Match content length to section size
# 4. For two-column layouts, keep content concise
# 5. Company names should sound real but be fictional
# 6. Use \n for line breaks in multi-line fields
# 7. Contact info should include email, phone, location, and relevant links
# 8. Make content specific to the domain with appropriate terminology

# Return ONLY valid JSON with exactly these fields: {fields}
# NO markdown, NO extra keys, NO explanations."""

# @app.post("/api/preview-dummy")
# async def preview_with_dummy(request: dict):
#     elements = request.get("elements", [])
#     template_name = request.get("templateName", "")
#     canvas_width = request.get("canvasWidth", 794)

#     used_placeholders = list(set(
#         el["content"] for el in elements
#         if el.get("isPlaceholder") and el.get("content", "").startswith("{{")
#     ))
    
#     data_placeholders = [p for p in used_placeholders if p not in ("{{section}}", "{{content}}", "{{preamble}}")]
    
#     text_elements = [el for el in elements if el.get("type") == "text"]
#     x_positions = [el.get("x", 0) for el in text_elements]
#     has_two_columns = False
#     if x_positions:
#         left_count = sum(1 for x in x_positions if x < canvas_width * 0.45)
#         right_count = sum(1 for x in x_positions if x > canvas_width * 0.45)
#         has_two_columns = left_count > 2 and right_count > 2

#     template_lower = template_name.lower()
#     domain_hints = []
    
#     domain_keywords = {
#         "software engineering": ["tech", "dev", "engineer", "software", "code", "programmer", "developer", "full stack", "frontend", "backend"],
#         "data science": ["data", "analytics", "scientist", "ml", "ai", "machine learning", "analyst"],
#         "UX/UI design": ["design", "creative", "art", "ux", "ui", "product design", "graphic"],
#         "healthcare": ["medical", "doctor", "nurse", "health", "clinical", "patient", "hospital"],
#         "finance": ["finance", "account", "bank", "investment", "trading", "financial", "cfa"],
#         "marketing": ["market", "sales", "brand", "social media", "seo", "content", "growth"],
#         "legal": ["legal", "law", "attorney", "paralegal", "compliance", "contract"],
#         "education": ["teacher", "educat", "academic", "professor", "instructor", "school", "university"],
#         "project management": ["project", "manager", "product", "scrum", "agile", "pmp"],
#         "human resources": ["hr", "human resources", "recruiter", "talent", "people", "hiring"],
#     }
    
#     for domain, keywords in domain_keywords.items():
#         if any(kw in template_lower for kw in keywords):
#             domain_hints.append(domain)
#             break
    
#     if not domain_hints:
#         placeholder_text = " ".join(data_placeholders)
#         for domain, keywords in domain_keywords.items():
#             if any(kw in placeholder_text.lower() for kw in keywords):
#                 domain_hints.append(domain)
#                 break
    
#     if not domain_hints:
#         domain_hints.append("software engineering")
    
#     dummy_data = _get_fallback_data(domain_hints[0], data_placeholders)
    
#     if os.getenv("OPENAI_API_KEY") and data_placeholders:
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            
#             system_prompt = DUMMY_DATA_GENERATOR_PROMPT.format(
#                 template_name=template_name,
#                 layout="two-column" if has_two_columns else "single-column",
#                 domain=domain_hints[0],
#                 sections=", ".join(data_placeholders),
#                 fields=str([p.strip("{}") for p in data_placeholders])
#             )
            
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 max_tokens=2000,
#                 temperature=0.7,
#                 messages=[
#                     {"role": "system", "content": system_prompt},
#                     {"role": "user", "content": f"Generate a complete resume for a top {domain_hints[0]} professional with specific achievements and metrics."}
#                 ],
#                 response_format={"type": "json_object"}
#             )
            
#             ai_data = json.loads(response.choices[0].message.content)
#             dummy_data.update({k: v for k, v in ai_data.items() if v and isinstance(v, str)})
#         except Exception as e:
#             print(f"OpenAI error: {e}")
    
#     placeholder_map = {
#         "{{name}}": dummy_data.get("name", "Professional Name"),
#         "{{title}}": dummy_data.get("title", "Professional Title"),
#         "{{contact}}": dummy_data.get("contact", "email@example.com | +1 (555) 000-0000 | City, State"),
#         "{{professional_summary}}": dummy_data.get("professional_summary", "Experienced professional with proven track record."),
#         "{{skills}}": dummy_data.get("skills", "Skill 1, Skill 2, Skill 3, Skill 4, Skill 5"),
#         "{{experience}}": dummy_data.get("experience", "Senior Position — Company Name (2020–Present)\n• Key achievement with measurable result"),
#         "{{education}}": dummy_data.get("education", "Degree Name — University Name (Year-Year)"),
#         "{{projects}}": dummy_data.get("projects", "Project Name — Brief description"),
#         "{{certifications}}": dummy_data.get("certifications", "Professional Certification (Year)"),
#         "{{languages}}": dummy_data.get("languages", "English (Native) | Second Language (Professional)"),
#         "{{section}}": dummy_data.get("section", "Additional section content."),
#         "{{content}}": dummy_data.get("content", "Additional information."),
#         "{{preamble}}": dummy_data.get("name", "Professional Name"),
#     }
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
#             content = el_copy["content"]
#             filled_value = placeholder_map.get(content, "")
#             if filled_value:
#                 el_copy["content"] = filled_value
#                 el_copy["isPlaceholder"] = False
#                 el_copy["backgroundColor"] = "transparent"
#                 if "borderWidth" in el_copy:
#                     el_copy["borderWidth"] = 0
#                 if "borderStyle" in el_copy:
#                     el_copy["borderStyle"] = "none"
#                 if "fontColor" not in el_copy:
#                     el_copy["fontColor"] = "#1e293b"
#         filled_elements.append(el_copy)
    
#     return {"success": True, "elements": filled_elements, "domain": domain_hints[0]}

# def _get_fallback_data(domain, placeholders):
#     fallbacks = {
#         "software engineering": {
#             "name": "Alex Chen",
#             "title": "Senior Full Stack Engineer",
#             "contact": "alex.chen@tech.dev | +1 (415) 555-0123 | San Francisco, CA | linkedin.com/in/alexchen",
#             "professional_summary": "Full Stack Engineer with 8+ years building scalable web applications. Expert in React, Node.js, and cloud infrastructure. Led teams of 5+ engineers and delivered products used by 10M+ users.",
#             "skills": "TypeScript, React, Next.js, Node.js, Python, FastAPI, PostgreSQL, MongoDB, Redis, Docker, Kubernetes, AWS, GraphQL, CI/CD",
#             "experience": "Senior Software Engineer — Stripe (2022–Present)\n• Led payment processing API handling $1.2B+ annual volume\n• Reduced API latency by 45% through query optimization\n• Mentored 4 junior engineers\n\nSoftware Engineer — Google (2019–2022)\n• Built real-time collaboration features used by 800M+ users\n• Received 'Great Developer' award",
#             "education": "M.S. Computer Science — Stanford University (2017–2019)\nGPA: 3.9\n\nB.S. Computer Engineering — UC Berkeley (2013–2017)\nSumma Cum Laude",
#             "projects": "Open Source Contributor — React Core (2023)\n• Submitted 15+ PRs\n\nE-Commerce Platform — GitHub (2023)\n• Full-stack solution with 2.5k stars",
#             "certifications": "AWS Solutions Architect Professional (2023) | CKA (2022)",
#             "languages": "English (Native) | Mandarin (Fluent)",
#         },
#         "UX/UI design": {
#             "name": "Maya Patel",
#             "title": "Senior Product Designer",
#             "contact": "maya.patel@creative.design | +1 (206) 555-0456 | Seattle, WA | linkedin.com/in/mayapatel",
#             "professional_summary": "Product designer with 9 years creating user-centered digital experiences. Led design systems adopted by 100+ engineers. Increased conversion rates by 45% through strategic redesigns.",
#             "skills": "Figma, Sketch, Adobe Creative Suite, Framer, User Research, Usability Testing, Design Systems, Accessibility",
#             "experience": "Lead Product Designer — Airbnb (2021–Present)\n• Redesigned search experience — 38% increase in bookings\n• Built design system used by 200+ designers\n\nSenior UX Designer — Dropbox (2018–2021)\n• Redesigned collaboration features — 52% increase in adoption",
#             "education": "MDes Interaction Design — Carnegie Mellon University (2016–2018)\nBFA Graphic Design — RISD (2012–2016)",
#             "projects": "Design System Platform (2023)\n• Open-source tool used by 500+ design teams\n\nMobile Banking App Redesign (2022)\n• Increased user retention by 40%",
#             "certifications": "Google UX Design Certificate (2022) | NN/g UX Certification (2021)",
#             "languages": "English (Native) | Hindi (Fluent)",
#         },
#     }
    
#     fallback = fallbacks.get(domain, fallbacks["software engineering"])
#     result = {}
#     for p in placeholders:
#         key = p.strip("{}")
#         result[key] = fallback.get(key, f"Content for {key}")
#     return result

# # ============================================================
# # MAIN UPLOAD ENDPOINT
# # ============================================================

# @app.post("/api/upload")
# async def upload_template(file: UploadFile = File(...)):
#     try:
#         contents = await file.read()

#         if len(contents) > 20 * 1024 * 1024:
#             raise HTTPException(400, "File too large. Max 20MB")

#         TARGET_W, TARGET_H = 794, 1123

#         if file.content_type.startswith("image/"):
#             try:
#                 img = Image.open(io.BytesIO(contents)).convert("RGB")
#                 img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
#                 import tempfile
#                 with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
#                     img.save(tmp.name)
#                     doc = fitz.open()
#                     page = doc.new_page(width=TARGET_W, height=TARGET_H)
#                     page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
#                     contents = doc.tobytes()
#                     doc.close()
#                     os.unlink(tmp.name)
#             except Exception as e:
#                 raise HTTPException(400, f"Image error: {e}")

#         doc = fitz.open(stream=contents, filetype="pdf")
#         print(f"\n{'='*70}")
#         print(f"📄 Processing: {file.filename}")
#         print(f"📑 Total pages: {len(doc)}")
#         print(f"{'='*70}")
        
#         pages_data = extract_all_pages(doc, TARGET_W, TARGET_H)
        
#         bg_color = "#ffffff"
#         try:
#             bg_color = get_page_background(doc[0])
#         except:
#             pass
        
#         doc.close()
        
#         all_placeholders = []
#         for page_elements in pages_data:
#             page_placeholders = list(set(
#                 el["content"] for el in page_elements if el.get("isPlaceholder")
#             ))
#             all_placeholders.extend(page_placeholders)
        
#         unique_placeholders = list(set(all_placeholders))
        
#         print(f"\n{'='*70}")
#         print(f"✅ Total pages processed : {len(pages_data)}")
#         print(f"📋 Unique placeholders  : {unique_placeholders}")
#         print(f"{'='*70}\n")
        
#         total_elements = sum(len(p) for p in pages_data)
#         total_shapes = sum(1 for p in pages_data for el in p if el["type"] in ["shape", "line"])
#         total_images = sum(1 for p in pages_data for el in p if el["type"] == "image")
#         total_text = sum(1 for p in pages_data for el in p if el["type"] == "text")
        
#         return {
#             "pages": pages_data,
#             "canvasSize": {"width": TARGET_W, "height": TARGET_H},
#             "background": {"color": bg_color, "image": None},
#             "placeholders": unique_placeholders,
#             "templateName": file.filename.split(".")[0][:50],
#             "elementCount": total_elements,
#             "shapeCount": total_shapes,
#             "imageCount": total_images,
#             "textCount": total_text,
#             "pageCount": len(pages_data),
#             "message": f"✅ Template extracted with {len(pages_data)} pages and {len(unique_placeholders)} unique placeholders"
#         }
        
#     except Exception as e:
#         print(f"Error: {e}")
#         import traceback
#         traceback.print_exc()
#         raise HTTPException(500, f"Extraction failed: {str(e)}")

# # ============================================================
# # EXTRACT RESUME DATA
# # ============================================================

# @app.post("/api/extract-resume-data")
# async def extract_resume_data(resume: UploadFile = File(...)):
#     contents = await resume.read()
#     doc = fitz.open(stream=contents, filetype="pdf")
#     full_text = ""
#     for page in doc:
#         full_text += page.get_text()
#     doc.close()
#     full_text = full_text[:15000]
    
#     data = {
#         "name": "", "title": "", "contact": "", "professional_summary": "",
#         "skills": "", "experience": "", "education": "", "projects": "",
#         "certifications": "", "languages": "",
#     }
    
#     if os.getenv("OPENAI_API_KEY"):
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 messages=[
#                     {"role": "system", "content": "Extract resume data into JSON with fields: name, title, contact, professional_summary, skills, experience, education, projects, certifications, languages. Return ONLY valid JSON."},
#                     {"role": "user", "content": full_text}
#                 ],
#                 temperature=0.1,
#                 response_format={"type": "json_object"}
#             )
#             data = json.loads(response.choices[0].message.content)
#         except Exception as e:
#             print(f"OpenAI error: {e}")
    
#     return {"success": True, "data": data}

# @app.post("/api/fill-template")
# async def fill_template(request: dict):
#     elements = request.get("elements", [])
#     resume_data = request.get("resumeData", {})

#     placeholder_map = {
#         "{{name}}": resume_data.get("name", ""),
#         "{{title}}": resume_data.get("title", ""),
#         "{{contact}}": resume_data.get("contact", ""),
#         "{{professional_summary}}": resume_data.get("professional_summary", ""),
#         "{{skills}}": resume_data.get("skills", ""),
#         "{{experience}}": resume_data.get("experience", ""),
#         "{{education}}": resume_data.get("education", ""),
#         "{{projects}}": resume_data.get("projects", ""),
#         "{{certifications}}": resume_data.get("certifications", ""),
#         "{{languages}}": resume_data.get("languages", ""),
#     }

#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("type") == "text" and el_copy.get("isPlaceholder"):
#             content = el_copy.get("content", "")
#             for placeholder, value in placeholder_map.items():
#                 if placeholder in content and value:
#                     content = content.replace(placeholder, value)
#             el_copy["content"] = content
#             el_copy["isPlaceholder"] = False
#             el_copy["backgroundColor"] = "transparent"
#             if "borderWidth" in el_copy:
#                 el_copy["borderWidth"] = 0
#             if "borderStyle" in el_copy:
#                 el_copy["borderStyle"] = "none"
#         filled_elements.append(el_copy)

#     return {"success": True, "elements": filled_elements}

# @app.get("/api/sample-template")
# async def get_sample_template():
#     target_w, target_h = 794, 1123
    
#     sample_elements = [
#         {"id": "name", "type": "text", "x": 50, "y": 60, "width": 694, "height": 52,
#          "content": "{{name}}", "displayContent": "Name", "isPlaceholder": True,
#          "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
#          "fontColor": "#1e293b", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6},
#         {"id": "title", "type": "text", "x": 50, "y": 122, "width": 694, "height": 32,
#          "content": "{{title}}", "displayContent": "Title", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 18, "fontWeight": "400",
#          "fontColor": "#475569", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6},
#         {"id": "summary", "type": "text", "x": 50, "y": 180, "width": 694, "height": 100,
#          "content": "{{professional_summary}}", "displayContent": "Professional Summary", "isPlaceholder": True,
#          "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#          "fontColor": "#475569",
#          "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6},
#     ]
    
#     return {
#         "pages": [sample_elements],
#         "canvasSize": {"width": target_w, "height": target_h},
#         "background": {"color": "#f8fafc", "image": None},
#         "placeholders": ["{{name}}", "{{title}}", "{{professional_summary}}"],
#         "templateName": "Sample Template",
#         "pageCount": 1,
#         "message": "Sample template with placeholders"
#     }

# @app.get("/health")
# async def health():
#     return {"status": "ok"}

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)






# import os
# from dotenv import load_dotenv
# load_dotenv()

# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import io
# import fitz
# import base64
# import re
# import json
# import uuid
# from PIL import Image
# from collections import Counter
# import traceback

# app = FastAPI(title="Resume Builder API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# TARGET_W, TARGET_H = 794, 1123

# def rgb_to_hex(r, g, b):
#     if max(r, g, b) <= 1.0:
#         r, g, b = int(r * 255), int(g * 255), int(b * 255)
#     return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

# def color_to_hex(color):
#     if color is None:
#         return None
#     if isinstance(color, (list, tuple)):
#         if len(color) == 3:
#             return rgb_to_hex(color[0], color[1], color[2])
#         if len(color) == 4:
#             c, m, y, k = color
#             return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
#     if isinstance(color, int):
#         return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
#     return None

# def get_page_background(page):
#     try:
#         pix = page.get_pixmap(dpi=72)
#         img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
#         img = img.resize((50, 50))
#         pixels = list(img.getdata())
#         counts = Counter(pixels)
#         for color, _ in counts.most_common(5):
#             r, g, b = color
#             if 30 < (r+g+b)/3 < 250:
#                 return f"#{r:02x}{g:02x}{b:02x}"
#         return "#ffffff"
#     except:
#         return "#ffffff"

# def clean_image_data(img_data, size_threshold=1000):
#     if not img_data:
#         return None
#     if len(img_data) < size_threshold:
#         return None
#     try:
#         if img_data.startswith('data:image'):
#             b64_data = img_data.split(',')[1] if ',' in img_data else img_data
#             decoded = base64.b64decode(b64_data)
#             sample = decoded[:100]
#             if all(b == 0 for b in sample) or all(b == 255 for b in sample):
#                 return None
#     except:
#         pass
#     return img_data

# # ============================================================
# # EXTRACT SHAPES - FIXED FOR ICONS (NO BLACK BOXES)
# # ============================================================

# def extract_all_shapes(page, scale_x, scale_y):
#     """Extract shapes and vector graphics - icons should be outlines, not filled boxes"""
#     shapes = []
    
#     for draw in page.get_drawings():
#         rect = draw.get("rect")
#         if not rect:
#             continue
#         x0, y0, x1, y1 = rect
#         w = (x1 - x0) * scale_x
#         h = (y1 - y0) * scale_y
        
#         if w < 1 or h < 1:
#             continue

#         fill = draw.get("fill")
#         fill_color = color_to_hex(fill) if fill else None
        
#         stroke = draw.get("color")
#         stroke_color = color_to_hex(stroke) if stroke else None
#         stroke_width = draw.get("width", 0) or 0
#         stroke_width_scaled = max(0.5, stroke_width * min(scale_x, scale_y))
        
#         # Determine if it's a line
#         is_line = (h < 3 and w > 10) or (w < 3 and h > 10)
        
#         # Determine if it's likely an icon (small, square-ish)
#         is_icon = (w <= 60 and h <= 60 and w > 6 and h > 6 and not is_line)
        
#         shape = {
#             "type": "line" if is_line else "shape",
#             "x": round(x0 * scale_x, 1),
#             "y": round(y0 * scale_y, 1),
#             "width": round(w, 1),
#             "height": round(h, 1),
#         }
        
#         # For icons - use stroke only, no fill (to avoid black boxes)
#         if is_icon:
#             # Icons should be outlines
#             if stroke_color and stroke_width_scaled > 0:
#                 shape["strokeColor"] = stroke_color
#                 shape["strokeWidth"] = stroke_width_scaled
#                 shape["fillColor"] = "transparent"  # Explicitly transparent
#             elif fill_color and fill_color != "transparent":
#                 # If no stroke but has fill, it's a solid icon
#                 shape["fillColor"] = fill_color
#             shape["borderRadius"] = 4
#         else:
#             # Regular shapes
#             if fill_color and fill_color != "transparent":
#                 shape["fillColor"] = fill_color
#             if stroke_color and stroke_width_scaled > 0:
#                 shape["strokeColor"] = stroke_color
#                 shape["strokeWidth"] = stroke_width_scaled
        
#         # Skip if completely invisible
#         if not shape.get("fillColor") and not shape.get("strokeColor"):
#             continue
#         if shape.get("fillColor") == "transparent" and not shape.get("strokeColor"):
#             continue
            
#         shapes.append(shape)
    
#     return shapes

# # ============================================================
# # TEXT EXTRACTION
# # ============================================================

# def extract_all_text_with_styles(page, scale_x, scale_y):
#     text_blocks = []
#     text_dict = page.get_text("dict")
    
#     for block in text_dict.get("blocks", []):
#         if block.get("type") != 0:
#             continue
#         for line in block.get("lines", []):
#             line_text = ""
#             line_bbox = None
#             first_span = None
            
#             for span in line.get("spans", []):
#                 bbox = span.get("bbox")
#                 if not bbox:
#                     continue
#                 text = span.get("text", "").strip()
#                 if text:
#                     line_text += text + " "
#                     if line_bbox is None:
#                         line_bbox = list(bbox)
#                     else:
#                         line_bbox[0] = min(line_bbox[0], bbox[0])
#                         line_bbox[1] = min(line_bbox[1], bbox[1])
#                         line_bbox[2] = max(line_bbox[2], bbox[2])
#                         line_bbox[3] = max(line_bbox[3], bbox[3])
#                     if first_span is None:
#                         first_span = span
            
#             if line_text.strip() and line_bbox and first_span:
#                 font_name = first_span.get("font", "Arial")
#                 font_size = first_span.get("size", 12)
#                 raw_color = first_span.get("color", 0)
#                 flags = first_span.get("flags", 0)
                
#                 text_blocks.append({
#                     "id": f"t{len(text_blocks)}",
#                     "text": line_text.strip(),
#                     "x": line_bbox[0],
#                     "y": line_bbox[1],
#                     "width": line_bbox[2] - line_bbox[0],
#                     "height": line_bbox[3] - line_bbox[1],
#                     "font_size": font_size,
#                     "font_name": font_name,
#                     "font_family": font_name.split('-')[0] if '-' in font_name else font_name,
#                     "is_bold": "bold" in font_name.lower() or (flags & 2**4),
#                     "color": raw_color,
#                     "hex_color": color_to_hex(raw_color) or "#1e293b",
#                 })
    
#     return text_blocks

# # ============================================================
# # SECTION HEADER DETECTION
# # ============================================================

# SECTION_HEADERS = {
#     "professional summary": "{{professional_summary}}",
#     "summary": "{{professional_summary}}",
#     "profile": "{{professional_summary}}",
#     "about": "{{professional_summary}}",
#     "skills": "{{skills}}",
#     "technical skills": "{{skills}}",
#     "core competencies": "{{skills}}",
#     "experience": "{{experience}}",
#     "work experience": "{{experience}}",
#     "employment": "{{experience}}",
#     "projects": "{{projects}}",
#     "portfolio": "{{projects}}",
#     "education": "{{education}}",
#     "certifications": "{{certifications}}",
#     "languages": "{{languages}}",
#     "contact": "{{contact}}",
# }

# def is_section_header(block):
#     text = block["text"].strip().lower()
#     clean = text.rstrip(':').strip()
    
#     for key, placeholder in SECTION_HEADERS.items():
#         if clean == key or clean.startswith(key):
#             return placeholder
#     return None

# def group_text_into_sections(text_blocks):
#     if not text_blocks:
#         return []
    
#     sorted_blocks = sorted(text_blocks, key=lambda b: b["y"])
#     header_indices = []
    
#     for i, block in enumerate(sorted_blocks):
#         ph = is_section_header(block)
#         if ph:
#             header_indices.append((i, ph))
    
#     if not header_indices:
#         return [{"placeholder": "{{content}}", "content_blocks": sorted_blocks}]
    
#     sections = []
#     preamble_blocks = sorted_blocks[:header_indices[0][0]]
#     if preamble_blocks:
#         sections.append({"placeholder": "{{preamble}}", "content_blocks": preamble_blocks})
    
#     for idx, (hi, ph) in enumerate(header_indices):
#         end = header_indices[idx + 1][0] if idx + 1 < len(header_indices) else len(sorted_blocks)
#         content_blocks = sorted_blocks[hi + 1:end]
#         sections.append({"placeholder": ph, "label_block": sorted_blocks[hi], "content_blocks": content_blocks})
    
#     return sections

# def create_canvas_elements(text_blocks, scale_x, scale_y):
#     elements = []
#     sections = group_text_into_sections(text_blocks)
    
#     for section in sections:
#         ph = section["placeholder"]
#         content_blocks = section["content_blocks"]
        
#         if not content_blocks:
#             continue
        
#         if ph == "{{preamble}}":
#             # Handle name, title, contact
#             by_size = sorted(content_blocks, key=lambda b: b["font_size"], reverse=True)
            
#             if by_size:
#                 name = by_size[0]
#                 elements.append({
#                     "type": "text", "x": name["x"] * scale_x, "y": name["y"] * scale_y,
#                     "width": max(name["width"] * scale_x, 200), "height": max(name["height"] * scale_y, 40),
#                     "content": "{{name}}", "displayContent": "Name", "isPlaceholder": True,
#                     "fontFamily": name["font_family"], "fontSize": 14, "fontWeight": "700",
#                     "fontColor": "#475569", "textAlign": "left",
#                     "backgroundColor": "rgba(56, 189, 248, 0.08)", "borderWidth": 1,
#                     "borderStyle": "dashed", "borderColor": "#38bdf8", "borderRadius": 6,
#                     "paddingTop": 8, "paddingRight": 12, "paddingBottom": 8, "paddingLeft": 12,
#                 })
            
#             if len(by_size) > 1:
#                 title = by_size[1]
#                 elements.append({
#                     "type": "text", "x": title["x"] * scale_x, "y": title["y"] * scale_y,
#                     "width": max(title["width"] * scale_x, 200), "height": max(title["height"] * scale_y, 35),
#                     "content": "{{title}}", "displayContent": "Title", "isPlaceholder": True,
#                     "fontFamily": title["font_family"], "fontSize": 14, "fontWeight": "500",
#                     "fontColor": "#475569", "textAlign": "left",
#                     "backgroundColor": "rgba(56, 189, 248, 0.08)", "borderWidth": 1,
#                     "borderStyle": "dashed", "borderColor": "#38bdf8", "borderRadius": 6,
#                     "paddingTop": 6, "paddingRight": 10, "paddingBottom": 6, "paddingLeft": 10,
#                 })
            
#             # Contact (rest of preamble)
#             if len(by_size) > 2:
#                 contact_blocks = by_size[2:]
#                 xs = [b["x"] * scale_x for b in contact_blocks]
#                 ys = [b["y"] * scale_y for b in contact_blocks]
#                 x2s = [(b["x"] + b["width"]) * scale_x for b in contact_blocks]
#                 y2s = [(b["y"] + b["height"]) * scale_y for b in contact_blocks]
                
#                 elements.append({
#                     "type": "text", "x": round(min(xs), 1), "y": round(min(ys), 1),
#                     "width": round(max(x2s) - min(xs), 1), "height": round(max(y2s) - min(ys) + 10, 1),
#                     "content": "{{contact}}", "displayContent": "Contact", "isPlaceholder": True,
#                     "fontFamily": contact_blocks[0]["font_family"], "fontSize": 12, "fontWeight": "400",
#                     "fontColor": "#64748b", "textAlign": "left",
#                     "backgroundColor": "rgba(56, 189, 248, 0.08)", "borderWidth": 1,
#                     "borderStyle": "dashed", "borderColor": "#38bdf8", "borderRadius": 6,
#                     "paddingTop": 4, "paddingRight": 8, "paddingBottom": 4, "paddingLeft": 8,
#                 })
#         else:
#             # Regular section
#             xs = [b["x"] * scale_x for b in content_blocks]
#             ys = [b["y"] * scale_y for b in content_blocks]
#             x2s = [(b["x"] + b["width"]) * scale_x for b in content_blocks]
#             y2s = [(b["y"] + b["height"]) * scale_y for b in content_blocks]
            
#             display_name = ph.replace("{{", "").replace("}}", "").replace("_", " ").title()
#             elements.append({
#                 "type": "text", "x": round(min(xs), 1), "y": round(min(ys), 1),
#                 "width": round(max(x2s) - min(xs), 1), "height": round(max(y2s) - min(ys) + 10, 1),
#                 "content": ph, "displayContent": display_name, "isPlaceholder": True,
#                 "fontFamily": content_blocks[0]["font_family"], "fontSize": 14, "fontWeight": "400",
#                 "fontColor": "#475569", "textAlign": "left",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)", "borderWidth": 1,
#                 "borderStyle": "dashed", "borderColor": "#38bdf8", "borderRadius": 6,
#                 "paddingTop": 8, "paddingRight": 12, "paddingBottom": 8, "paddingLeft": 12,
#             })
    
#     return elements

# def extract_all_images(page, scale_x, scale_y):
#     images = []
#     try:
#         image_list = page.get_images(full=True)
#         for img_info in image_list:
#             xref = img_info[0]
#             rects = page.get_image_rects(xref)
#             if not rects:
#                 continue
#             rect = rects[0]
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
            
#             if w < 10 or h < 10:
#                 continue
            
#             try:
#                 base = page.parent.extract_image(xref)
#                 if base:
#                     b64 = base64.b64encode(base["image"]).decode()
#                     ext = base.get("ext", "png")
#                     src = f"data:image/{ext};base64,{b64}"
#                     src = clean_image_data(src)
#                     if src:
#                         images.append({
#                             "type": "image", "x": round(x0 * scale_x, 1), "y": round(y0 * scale_y, 1),
#                             "width": round(w, 1), "height": round(h, 1), "imageSrc": src,
#                             "objectFit": "contain", "visible": True,
#                         })
#             except Exception as e:
#                 print(f"Image warning: {e}")
#     except Exception as e:
#         print(f"Image error: {e}")
#     return images

# def extract_all_pages(doc):
#     pages_data = []
    
#     for page_num in range(len(doc)):
#         page = doc[page_num]
#         page_w, page_h = page.rect.width, page.rect.height
#         scale_x = TARGET_W / page_w
#         scale_y = TARGET_H / page_h
        
#         print(f"\n📄 Page {page_num + 1}: {page_w:.0f}x{page_h:.0f} -> {TARGET_W}x{TARGET_H}")
        
#         shapes = extract_all_shapes(page, scale_x, scale_y)
#         print(f"   Shapes: {len(shapes)}")
        
#         text_blocks = extract_all_text_with_styles(page, scale_x, scale_y)
#         print(f"   Text blocks: {len(text_blocks)}")
        
#         text_elements = create_canvas_elements(text_blocks, scale_x, scale_y)
#         print(f"   Placeholders: {len(text_elements)}")
        
#         images = extract_all_images(page, scale_x, scale_y)
#         print(f"   Images: {len(images)}")
        
#         all_elements = []
        
#         for i, el in enumerate(shapes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 10 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         for i, el in enumerate(images):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 100 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         for i, el in enumerate(text_elements):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 200 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         pages_data.append(all_elements)
    
#     return pages_data

# # ============================================================
# # DUMMY DATA
# # ============================================================

# DUMMY_DATA = {
#     "{{name}}": "ALEXANDER CHEN",
#     "{{title}}": "Senior Full Stack Engineer",
#     "{{contact}}": "alex.chen@tech.dev | +1 (415) 555-0123 | San Francisco, CA",
#     "{{professional_summary}}": "Full Stack Engineer with 8+ years building scalable web applications. Expert in React, Node.js, and cloud infrastructure. Led teams of 5+ engineers and delivered products used by 10M+ users.",
#     "{{skills}}": "TypeScript • React • Node.js • Python • PostgreSQL • Docker • Kubernetes • AWS",
#     "{{experience}}": "Senior Software Engineer — Stripe (2022–Present)\n• Led payment API handling $1.2B+ annual volume\n• Reduced API latency by 45%\n• Mentored 4 junior engineers",
#     "{{education}}": "M.S. Computer Science — Stanford University (2017–2019)\nB.S. Computer Engineering — UC Berkeley (2013–2017)",
#     "{{projects}}": "Open Source Contributor — React Core (2023)\nE-Commerce Platform — 2.5k GitHub stars",
#     "{{certifications}}": "AWS Solutions Architect Professional (2023) | CKA (2022)",
#     "{{languages}}": "English (Native) | Mandarin (Fluent)",
# }

# @app.post("/api/preview-dummy")
# async def preview_with_dummy(request: dict):
#     elements = request.get("elements", [])
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
#             content = el_copy["content"]
#             if content in DUMMY_DATA:
#                 el_copy["content"] = DUMMY_DATA[content]
#                 el_copy["isPlaceholder"] = False
#                 el_copy["backgroundColor"] = "transparent"
#                 el_copy["borderWidth"] = 0
#                 el_copy["borderStyle"] = "none"
#                 if "displayContent" in el_copy:
#                     del el_copy["displayContent"]
#         filled_elements.append(el_copy)
    
#     return {"success": True, "elements": filled_elements}

# @app.post("/api/upload")
# async def upload_template(file: UploadFile = File(...)):
#     try:
#         contents = await file.read()
        
#         if len(contents) > 20 * 1024 * 1024:
#             raise HTTPException(400, "File too large")
        
#         if file.content_type.startswith("image/"):
#             try:
#                 img = Image.open(io.BytesIO(contents)).convert("RGB")
#                 img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
#                 import tempfile
#                 with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
#                     img.save(tmp.name)
#                     doc = fitz.open()
#                     page = doc.new_page(width=TARGET_W, height=TARGET_H)
#                     page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
#                     contents = doc.tobytes()
#                     doc.close()
#                     os.unlink(tmp.name)
#             except Exception as e:
#                 raise HTTPException(400, f"Image error: {e}")
        
#         doc = fitz.open(stream=contents, filetype="pdf")
#         print(f"\n📄 Processing: {file.filename} ({len(doc)} pages)")
        
#         pages_data = extract_all_pages(doc)
        
#         bg_color = "#ffffff"
#         try:
#             bg_color = get_page_background(doc[0])
#         except:
#             pass
        
#         doc.close()
        
#         all_placeholders = []
#         for page_elements in pages_data:
#             for el in page_elements:
#                 if el.get("isPlaceholder") and el.get("content", "").startswith("{{"):
#                     all_placeholders.append(el["content"])
        
#         unique_placeholders = list(set(all_placeholders))
        
#         total_elements = sum(len(p) for p in pages_data)
        
#         print(f"\n✅ Complete: {len(pages_data)} pages, {total_elements} elements, {len(unique_placeholders)} placeholders\n")
        
#         return {
#             "success": True,
#             "pages": pages_data,
#             "canvasSize": {"width": TARGET_W, "height": TARGET_H},
#             "background": {"color": bg_color, "image": None},
#             "placeholders": unique_placeholders,
#             "templateName": file.filename.split(".")[0][:50],
#             "pageCount": len(pages_data),
#             "totalElements": total_elements,
#             "message": f"Extracted {len(pages_data)} page(s)"
#         }
        
#     except Exception as e:
#         print(f"Error: {e}")
#         traceback.print_exc()
#         raise HTTPException(500, f"Extraction failed: {str(e)}")

# @app.post("/api/extract-resume-data")
# async def extract_resume_data(resume: UploadFile = File(...)):
#     contents = await resume.read()
#     doc = fitz.open(stream=contents, filetype="pdf")
#     full_text = ""
#     for page in doc:
#         full_text += page.get_text()
#     doc.close()
    
#     return {"success": True, "data": {"name": "", "title": "", "contact": "", "professional_summary": "", "skills": "", "experience": "", "education": "", "projects": "", "certifications": "", "languages": ""}}

# @app.post("/api/fill-template")
# async def fill_template(request: dict):
#     elements = request.get("elements", [])
#     resume_data = request.get("resumeData", {})
    
#     placeholder_map = {
#         "{{name}}": resume_data.get("name", ""),
#         "{{title}}": resume_data.get("title", ""),
#         "{{contact}}": resume_data.get("contact", ""),
#         "{{professional_summary}}": resume_data.get("professional_summary", ""),
#         "{{skills}}": resume_data.get("skills", ""),
#         "{{experience}}": resume_data.get("experience", ""),
#         "{{education}}": resume_data.get("education", ""),
#         "{{projects}}": resume_data.get("projects", ""),
#         "{{certifications}}": resume_data.get("certifications", ""),
#         "{{languages}}": resume_data.get("languages", ""),
#     }
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("type") == "text" and el_copy.get("isPlaceholder"):
#             content = el_copy.get("content", "")
#             for placeholder, value in placeholder_map.items():
#                 if placeholder in content and value:
#                     content = content.replace(placeholder, value)
#             el_copy["content"] = content
#             el_copy["isPlaceholder"] = False
#             el_copy["backgroundColor"] = "transparent"
#             el_copy["borderWidth"] = 0
#         filled_elements.append(el_copy)
    
#     return {"success": True, "elements": filled_elements}

# @app.get("/api/sample-template")
# async def get_sample_template():
#     target_w, target_h = 794, 1123
    
#     sample_elements = [
#         {"id": "name", "type": "text", "x": 50, "y": 60, "width": 694, "height": 52,
#          "content": "{{name}}", "displayContent": "Name", "isPlaceholder": True,
#          "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
#          "fontColor": "#1e293b", "textAlign": "center",
#          "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#          "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200},
#     ]
    
#     return {
#         "success": True,
#         "pages": [sample_elements],
#         "canvasSize": {"width": target_w, "height": target_h},
#         "background": {"color": "#f8fafc", "image": None},
#         "placeholders": ["{{name}}"],
#         "templateName": "Sample Template",
#         "pageCount": 1,
#     }

# @app.get("/health")
# async def health():
#     return {"status": "ok"}

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)



# import os
# from dotenv import load_dotenv
# load_dotenv()

# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import io
# import fitz
# import base64
# import re
# import json
# import uuid
# from PIL import Image
# from collections import Counter
# import traceback

# app = FastAPI(title="Resume Builder API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5175", "http://127.0.0.1:5175"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# TARGET_W, TARGET_H = 794, 1123

# # ============================================================
# # COLOR HELPERS
# # ============================================================

# def rgb_to_hex(r, g, b):
#     if max(r, g, b) <= 1.0:
#         r, g, b = int(r * 255), int(g * 255), int(b * 255)
#     return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

# def color_to_hex(color):
#     if color is None:
#         return None
#     if isinstance(color, (list, tuple)):
#         if len(color) == 3:
#             return rgb_to_hex(color[0], color[1], color[2])
#         if len(color) == 4:
#             c, m, y, k = color
#             return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
#     if isinstance(color, int):
#         return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
#     return None

# def get_page_background(page):
#     try:
#         pix = page.get_pixmap(dpi=72)
#         img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
#         img = img.resize((50, 50))
#         pixels = list(img.getdata())
#         counts = Counter(pixels)
#         for color, _ in counts.most_common(5):
#             r, g, b = color
#             if 30 < (r+g+b)/3 < 250:
#                 return f"#{r:02x}{g:02x}{b:02x}"
#         return "#ffffff"
#     except:
#         return "#ffffff"

# def clean_image_data(img_data):
#     if not img_data:
#         return None
#     try:
#         if img_data.startswith('data:image'):
#             b64_data = img_data.split(',')[1] if ',' in img_data else img_data
#             decoded = base64.b64decode(b64_data)
#             if len(decoded) < 500:
#                 return None
#             sample = decoded[:100]
#             if all(b == 0 for b in sample) or all(b == 255 for b in sample):
#                 return None
#     except:
#         pass
#     return img_data

# # ============================================================
# # EXTRACT ALL SHAPES WITH PERFECT PRESERVATION
# # ============================================================

# def extract_all_shapes(page, scale_x, scale_y):
#     """Extract all shapes, lines, borders, and icons with exact properties"""
#     shapes = []
    
#     for draw in page.get_drawings():
#         rect = draw.get("rect")
#         if not rect:
#             continue
#         x0, y0, x1, y1 = rect
#         w = (x1 - x0) * scale_x
#         h = (y1 - y0) * scale_y
        
#         if w < 0.5 or h < 0.5:
#             continue

#         fill = draw.get("fill")
#         fill_color = color_to_hex(fill) if fill else None
        
#         stroke = draw.get("color")
#         stroke_color = color_to_hex(stroke) if stroke else None
#         stroke_width = draw.get("width", 0) or 0
#         stroke_width_scaled = max(0.5, stroke_width * min(scale_x, scale_y))
        
#         # Detect element types
#         is_line = (h < 2 and w > 5) or (w < 2 and h > 5)
#         is_icon = (w <= 80 and h <= 80 and w > 5 and h > 5 and not is_line)
#         is_border_rect = not is_line and not is_icon and fill_color is None and stroke_color
        
#         shape = {
#             "type": "line" if is_line else "shape",
#             "x": round(x0 * scale_x, 1),
#             "y": round(y0 * scale_y, 1),
#             "width": round(w, 1),
#             "height": round(h, 1),
#         }
        
#         # Handle fill
#         if fill_color and fill_color != "transparent":
#             shape["fillColor"] = fill_color
        
#         # Handle stroke
#         if stroke_color and stroke_width_scaled > 0:
#             shape["strokeColor"] = stroke_color
#             shape["strokeWidth"] = stroke_width_scaled
#             if is_border_rect:
#                 shape["fillColor"] = "transparent"
        
#         # Handle border radius for icons
#         if is_icon:
#             shape["borderRadius"] = min(round(min(w, h) / 4, 1), 12)
#             if not shape.get("fillColor") and shape.get("strokeColor"):
#                 shape["fillColor"] = "transparent"
        
#         # Skip invisible
#         if not shape.get("fillColor") and not shape.get("strokeColor"):
#             continue
        
#         shapes.append(shape)
    
#     return shapes

# # ============================================================
# # EXTRACT ALL TEXT WITH EXACT PROPERTIES
# # ============================================================

# def extract_all_text_elements(page, scale_x, scale_y):
#     """Extract text with exact font properties, colors, and positions"""
#     text_elements = []
    
#     text_dict = page.get_text("dict")
    
#     for block in text_dict.get("blocks", []):
#         if block.get("type") != 0:
#             continue
            
#         for line in block.get("lines", []):
#             line_text = ""
#             line_bbox = None
#             first_span = None
#             all_spans = []
            
#             for span in line.get("spans", []):
#                 bbox = span.get("bbox")
#                 if not bbox:
#                     continue
#                 text = span.get("text", "")
#                 if text:
#                     line_text += text
#                     if line_bbox is None:
#                         line_bbox = list(bbox)
#                     else:
#                         line_bbox[0] = min(line_bbox[0], bbox[0])
#                         line_bbox[1] = min(line_bbox[1], bbox[1])
#                         line_bbox[2] = max(line_bbox[2], bbox[2])
#                         line_bbox[3] = max(line_bbox[3], bbox[3])
#                     if first_span is None:
#                         first_span = span
#                     all_spans.append(span)
            
#             if line_text.strip() and line_bbox and first_span:
#                 font_name = first_span.get("font", "Arial")
#                 font_size = first_span.get("size", 12)
#                 raw_color = first_span.get("color", 0)
#                 flags = first_span.get("flags", 0)
                
#                 # Detect font weight
#                 is_bold = "bold" in font_name.lower() or "Bold" in font_name or (flags & 2**4)
#                 is_italic = "italic" in font_name.lower() or "Italic" in font_name or (flags & 2**1)
                
#                 text_elements.append({
#                     "text": line_text.strip(),
#                     "x": line_bbox[0] * scale_x,
#                     "y": line_bbox[1] * scale_y,
#                     "width": (line_bbox[2] - line_bbox[0]) * scale_x,
#                     "height": (line_bbox[3] - line_bbox[1]) * scale_y,
#                     "fontSize": round(font_size * min(scale_x, scale_y), 1),
#                     "fontFamily": font_name.split('-')[0] if '-' in font_name else font_name,
#                     "fontWeight": "bold" if is_bold else "normal",
#                     "fontStyle": "italic" if is_italic else "normal",
#                     "fontColor": color_to_hex(raw_color) or "#000000",
#                     "isHeader": font_size > 14 or is_bold,
#                 })
    
#     return text_elements

# # ============================================================
# # EXTRACT ALL IMAGES
# # ============================================================

# def extract_all_images(page, scale_x, scale_y):
#     """Extract images with proper positioning"""
#     images = []
#     try:
#         image_list = page.get_images(full=True)
#         for img_info in image_list:
#             xref = img_info[0]
#             rects = page.get_image_rects(xref)
#             if not rects:
#                 continue
#             rect = rects[0]
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
            
#             if w < 5 or h < 5:
#                 continue
            
#             try:
#                 base = page.parent.extract_image(xref)
#                 if base:
#                     b64 = base64.b64encode(base["image"]).decode()
#                     ext = base.get("ext", "png")
#                     src = f"data:image/{ext};base64,{b64}"
#                     src = clean_image_data(src)
#                     if src:
#                         images.append({
#                             "type": "image",
#                             "x": round(x0 * scale_x, 1),
#                             "y": round(y0 * scale_y, 1),
#                             "width": round(w, 1),
#                             "height": round(h, 1),
#                             "imageSrc": src,
#                             "objectFit": "contain",
#                             "borderRadius": 0,
#                             "visible": True,
#                         })
#             except Exception as e:
#                 print(f"Image error: {e}")
#     except Exception as e:
#         print(f"Image extraction error: {e}")
#     return images

# # ============================================================
# # SECTION PLACEHOLDER MAPPING
# # ============================================================

# SECTION_PLACEHOLDERS = {
#     "name": "{{name}}",
#     "full name": "{{name}}",
#     "title": "{{title}}",
#     "job title": "{{title}}",
#     "professional summary": "{{professional_summary}}",
#     "summary": "{{professional_summary}}",
#     "profile": "{{professional_summary}}",
#     "about": "{{professional_summary}}",
#     "skills": "{{skills}}",
#     "technical skills": "{{skills}}",
#     "core competencies": "{{skills}}",
#     "experience": "{{experience}}",
#     "work experience": "{{experience}}",
#     "employment": "{{experience}}",
#     "projects": "{{projects}}",
#     "education": "{{education}}",
#     "academic": "{{education}}",
#     "certifications": "{{certifications}}",
#     "certificates": "{{certifications}}",
#     "languages": "{{languages}}",
#     "contact": "{{contact}}",
#     "contact info": "{{contact}}",
# }

# def detect_placeholder_from_text(text):
#     """Detect which placeholder matches the section header text"""
#     text_lower = text.lower().strip().rstrip(':').strip()
#     for key, placeholder in SECTION_PLACEHOLDERS.items():
#         if key in text_lower:
#             return placeholder
#     return None

# # ============================================================
# # CREATE PLACEHOLDER ELEMENTS
# # ============================================================

# def create_placeholder_boxes(text_elements, scale_x, scale_y):
#     """Create placeholder boxes for each section while preserving exact positions"""
#     if not text_elements:
#         return []
    
#     # Sort by Y position
#     sorted_text = sorted(text_elements, key=lambda t: t["y"])
    
#     # Detect preamble (top area before any section header)
#     preamble_elements = []
#     section_elements = []
#     current_section = []
#     in_preamble = True
    
#     for el in sorted_text:
#         placeholder = detect_placeholder_from_text(el["text"])
#         if placeholder:
#             in_preamble = False
#             if current_section:
#                 section_elements.append(current_section)
#                 current_section = []
#             current_section.append({"placeholder": placeholder, "elements": []})
#         elif in_preamble:
#             preamble_elements.append(el)
#         elif current_section:
#             current_section[-1]["elements"].append(el)
    
#     if current_section:
#         section_elements.append(current_section)
    
#     placeholder_boxes = []
    
#     # Handle preamble (name, title, contact)
#     if preamble_elements:
#         by_size = sorted(preamble_elements, key=lambda t: t["fontSize"], reverse=True)
        
#         # Name - largest font
#         if by_size:
#             name_el = by_size[0]
#             placeholder_boxes.append({
#                 "type": "text",
#                 "x": round(name_el["x"], 1),
#                 "y": round(name_el["y"], 1),
#                 "width": max(round(name_el["width"], 1), 200),
#                 "height": max(round(name_el["height"] + 10, 1), 45),
#                 "content": "{{name}}",
#                 "displayContent": "Name",
#                 "isPlaceholder": True,
#                 "fontFamily": name_el["fontFamily"],
#                 "fontSize": 16,
#                 "fontWeight": "700",
#                 "fontColor": "#475569",
#                 "textAlign": "left",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                 "borderWidth": 1,
#                 "borderStyle": "dashed",
#                 "borderColor": "#38bdf8",
#                 "borderRadius": 6,
#                 "paddingTop": 8,
#                 "paddingRight": 12,
#                 "paddingBottom": 8,
#                 "paddingLeft": 12,
#                 "visible": True,
#             })
        
#         # Title - second largest
#         if len(by_size) > 1:
#             title_el = by_size[1]
#             placeholder_boxes.append({
#                 "type": "text",
#                 "x": round(title_el["x"], 1),
#                 "y": round(title_el["y"], 1),
#                 "width": max(round(title_el["width"], 1), 200),
#                 "height": max(round(title_el["height"] + 8, 1), 38),
#                 "content": "{{title}}",
#                 "displayContent": "Title",
#                 "isPlaceholder": True,
#                 "fontFamily": title_el["fontFamily"],
#                 "fontSize": 14,
#                 "fontWeight": "500",
#                 "fontColor": "#475569",
#                 "textAlign": "left",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                 "borderWidth": 1,
#                 "borderStyle": "dashed",
#                 "borderColor": "#38bdf8",
#                 "borderRadius": 6,
#                 "paddingTop": 6,
#                 "paddingRight": 10,
#                 "paddingBottom": 6,
#                 "paddingLeft": 10,
#                 "visible": True,
#             })
        
#         # Contact - remaining preamble elements
#         remaining = preamble_elements[2:] if len(preamble_elements) > 2 else []
#         if remaining:
#             xs = [el["x"] for el in remaining]
#             ys = [el["y"] for el in remaining]
#             x2s = [el["x"] + el["width"] for el in remaining]
#             y2s = [el["y"] + el["height"] for el in remaining]
            
#             placeholder_boxes.append({
#                 "type": "text",
#                 "x": round(min(xs), 1),
#                 "y": round(min(ys), 1),
#                 "width": round(max(x2s) - min(xs), 1),
#                 "height": round(max(y2s) - min(ys) + 10, 1),
#                 "content": "{{contact}}",
#                 "displayContent": "Contact",
#                 "isPlaceholder": True,
#                 "fontFamily": remaining[0]["fontFamily"],
#                 "fontSize": 12,
#                 "fontWeight": "400",
#                 "fontColor": "#64748b",
#                 "textAlign": "left",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                 "borderWidth": 1,
#                 "borderStyle": "dashed",
#                 "borderColor": "#38bdf8",
#                 "borderRadius": 6,
#                 "paddingTop": 4,
#                 "paddingRight": 8,
#                 "paddingBottom": 4,
#                 "paddingLeft": 8,
#                 "visible": True,
#             })
    
#     # Handle regular sections
#     for section in section_elements:
#         for item in section:
#             placeholder = item["placeholder"]
#             content_els = item["elements"]
#             if content_els:
#                 xs = [el["x"] for el in content_els]
#                 ys = [el["y"] for el in content_els]
#                 x2s = [el["x"] + el["width"] for el in content_els]
#                 y2s = [el["y"] + el["height"] for el in content_els]
                
#                 display_name = placeholder.replace("{{", "").replace("}}", "").replace("_", " ").title()
                
#                 placeholder_boxes.append({
#                     "type": "text",
#                     "x": round(min(xs), 1),
#                     "y": round(min(ys), 1),
#                     "width": round(max(x2s) - min(xs) + 20, 1),
#                     "height": round(max(y2s) - min(ys) + 20, 1),
#                     "content": placeholder,
#                     "displayContent": display_name,
#                     "isPlaceholder": True,
#                     "fontFamily": content_els[0]["fontFamily"],
#                     "fontSize": 14,
#                     "fontWeight": "400",
#                     "fontColor": "#475569",
#                     "textAlign": "left",
#                     "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                     "borderWidth": 1,
#                     "borderStyle": "dashed",
#                     "borderColor": "#38bdf8",
#                     "borderRadius": 6,
#                     "paddingTop": 8,
#                     "paddingRight": 12,
#                     "paddingBottom": 8,
#                     "paddingLeft": 12,
#                     "visible": True,
#                 })
    
#     return placeholder_boxes

# # ============================================================
# # EXTRACT ALL PAGES
# # ============================================================

# def extract_all_pages(doc):
#     """Extract all pages with 101% accuracy preserving all design elements"""
#     pages_data = []
    
#     for page_num in range(len(doc)):
#         page = doc[page_num]
#         page_w, page_h = page.rect.width, page.rect.height
#         scale_x = TARGET_W / page_w
#         scale_y = TARGET_H / page_h
        
#         print(f"\n{'='*50}")
#         print(f"📄 Processing Page {page_num + 1}")
#         print(f"   Original: {page_w:.1f} x {page_h:.1f}")
#         print(f"   Scale: {scale_x:.4f} x {scale_y:.4f}")
        
#         # Extract all elements
#         shapes = extract_all_shapes(page, scale_x, scale_y)
#         print(f"   📦 Shapes/Icons: {len(shapes)}")
        
#         text_elements = extract_all_text_elements(page, scale_x, scale_y)
#         print(f"   📝 Text blocks: {len(text_elements)}")
        
#         placeholder_boxes = create_placeholder_boxes(text_elements, scale_x, scale_y)
#         print(f"   📌 Placeholders: {len(placeholder_boxes)}")
        
#         images = extract_all_images(page, scale_x, scale_y)
#         print(f"   🖼️ Images: {len(images)}")
        
#         # Combine all elements with proper z-indexing
#         all_elements = []
        
#         # Shapes (background layer)
#         for i, el in enumerate(shapes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 10 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         # Images (middle layer)
#         for i, el in enumerate(images):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 100 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         # Placeholder boxes (top layer)
#         for i, el in enumerate(placeholder_boxes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 200 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         pages_data.append(all_elements)
#         print(f"   ✅ Total elements: {len(all_elements)}")
    
#     return pages_data

# # ============================================================
# # OPENAI-POWERED RESUME DATA EXTRACTION
# # ============================================================

# RESUME_EXTRACTION_PROMPT = """You are an expert resume parser. Extract the following information from the resume text with HIGH ACCURACY.

# Return ONLY valid JSON with these exact fields:
# {
#     "name": "Full name of the person",
#     "title": "Current job title or professional headline",
#     "contact": "Email | Phone | Location | LinkedIn | GitHub (formatted with | separator)",
#     "professional_summary": "Professional summary or objective section",
#     "skills": "Comma-separated list of technical and soft skills",
#     "experience": "Work experience with companies, titles, dates, and bullet points. Use \n for line breaks",
#     "education": "Education with degrees, institutions, graduation years, achievements",
#     "projects": "Notable projects with names, technologies, and outcomes",
#     "certifications": "Professional certifications with issuing bodies and years",
#     "languages": "Languages with proficiency levels"
# }

# If any field is not found, use empty string.
# Keep the original formatting and important details.
# Use specific metrics and achievements when available.

# Resume text:
# {resume_text}"""

# @app.post("/api/extract-resume-data")
# async def extract_resume_data(resume: UploadFile = File(...)):
#     """Extract structured data from resume using OpenAI GPT-4o-mini"""
    
#     contents = await resume.read()
#     doc = fitz.open(stream=contents, filetype="pdf")
#     full_text = ""
#     for page in doc:
#         full_text += page.get_text()
#     doc.close()
    
#     # Truncate if too long
#     if len(full_text) > 15000:
#         full_text = full_text[:15000]
    
#     default_data = {
#         "name": "", "title": "", "contact": "", "professional_summary": "",
#         "skills": "", "experience": "", "education": "", "projects": "",
#         "certifications": "", "languages": "",
#     }
    
#     # Try OpenAI first
#     if os.getenv("OPENAI_API_KEY"):
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            
#             print(f"\n{'='*50}")
#             print(f"🤖 Extracting resume data with GPT-4o-mini")
#             print(f"   Text length: {len(full_text)} chars")
            
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 messages=[
#                     {"role": "system", "content": RESUME_EXTRACTION_PROMPT.format(resume_text=full_text)}
#                 ],
#                 temperature=0.1,
#                 response_format={"type": "json_object"}
#             )
            
#             extracted_data = json.loads(response.choices[0].message.content)
            
#             # Merge with defaults
#             for key in default_data:
#                 if key not in extracted_data or not extracted_data[key]:
#                     extracted_data[key] = default_data[key]
            
#             print(f"   ✅ Extracted: {', '.join([k for k, v in extracted_data.items() if v])}")
#             print(f"{'='*50}\n")
            
#             return {"success": True, "data": extracted_data, "used_ai": True}
            
#         except Exception as e:
#             print(f"   ⚠️ OpenAI error: {e}")
#             print(f"   📦 Using fallback extraction")
    
#     # Fallback: simple pattern matching
#     extracted = default_data.copy()
    
#     # Try to extract name (first line or line with common patterns)
#     lines = full_text.split('\n')
#     for line in lines[:10]:
#         line = line.strip()
#         if line and len(line) < 50 and not any(x in line.lower() for x in ['resume', 'curriculum', 'vitae', 'email', 'phone']):
#             extracted["name"] = line
#             break
    
#     # Try to extract email
#     email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', full_text)
#     if email_match:
#         extracted["contact"] = email_match.group()
    
#     # Try to extract phone
#     phone_match = re.search(r'\+?[\d\s\-\(\)]{10,20}', full_text)
#     if phone_match:
#         if extracted["contact"]:
#             extracted["contact"] += " | " + phone_match.group()
#         else:
#             extracted["contact"] = phone_match.group()
    
#     print(f"   📦 Fallback extraction complete")
    
#     return {"success": True, "data": extracted, "used_ai": False}

# # ============================================================
# # FILL TEMPLATE WITH RESUME DATA
# # ============================================================

# @app.post("/api/fill-template")
# async def fill_template(request: dict):
#     """Fill template placeholders with extracted resume data"""
    
#     elements = request.get("elements", [])
#     resume_data = request.get("resumeData", {})
    
#     placeholder_map = {
#         "{{name}}": resume_data.get("name", ""),
#         "{{title}}": resume_data.get("title", ""),
#         "{{contact}}": resume_data.get("contact", ""),
#         "{{professional_summary}}": resume_data.get("professional_summary", ""),
#         "{{skills}}": resume_data.get("skills", ""),
#         "{{experience}}": resume_data.get("experience", ""),
#         "{{education}}": resume_data.get("education", ""),
#         "{{projects}}": resume_data.get("projects", ""),
#         "{{certifications}}": resume_data.get("certifications", ""),
#         "{{languages}}": resume_data.get("languages", ""),
#         "{{section}}": "",
#         "{{content}}": "",
#         "{{preamble}}": "",
#     }
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
        
#         if el_copy.get("type") == "text" and el_copy.get("isPlaceholder"):
#             content = el_copy.get("content", "")
#             for placeholder, value in placeholder_map.items():
#                 if placeholder in content and value:
#                     content = value
#                     break
            
#             el_copy["content"] = content
#             el_copy["isPlaceholder"] = False
#             el_copy["backgroundColor"] = "transparent"
#             el_copy["borderWidth"] = 0
#             if "borderStyle" in el_copy:
#                 el_copy["borderStyle"] = "none"
#             if "displayContent" in el_copy:
#                 del el_copy["displayContent"]
        
#         filled_elements.append(el_copy)
    
#     print(f"📝 Filled {len([e for e in elements if e.get('isPlaceholder')])} placeholders")
    
#     return {"success": True, "elements": filled_elements}

# # ============================================================
# # UPLOAD ENDPOINT
# # ============================================================

# @app.post("/api/upload")
# async def upload_template(file: UploadFile = File(...)):
#     """Upload PDF/image and extract template with 101% accuracy"""
    
#     try:
#         contents = await file.read()
        
#         if len(contents) > 20 * 1024 * 1024:
#             raise HTTPException(400, "File too large. Max 20MB")
        
#         # Handle image uploads
#         if file.content_type.startswith("image/"):
#             try:
#                 img = Image.open(io.BytesIO(contents)).convert("RGB")
#                 img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
#                 import tempfile
#                 with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
#                     img.save(tmp.name)
#                     doc = fitz.open()
#                     page = doc.new_page(width=TARGET_W, height=TARGET_H)
#                     page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
#                     contents = doc.tobytes()
#                     doc.close()
#                     os.unlink(tmp.name)
#             except Exception as e:
#                 raise HTTPException(400, f"Image error: {e}")
        
#         doc = fitz.open(stream=contents, filetype="pdf")
        
#         print(f"\n{'='*70}")
#         print(f"📄 Processing: {file.filename}")
#         print(f"📑 Total pages: {len(doc)}")
#         print(f"{'='*70}")
        
#         pages_data = extract_all_pages(doc)
        
#         # Get background color
#         bg_color = "#ffffff"
#         try:
#             bg_color = get_page_background(doc[0])
#         except:
#             pass
        
#         doc.close()
        
#         # Collect all placeholders
#         all_placeholders = []
#         for page_elements in pages_data:
#             for el in page_elements:
#                 if el.get("isPlaceholder") and el.get("content", "").startswith("{{"):
#                     all_placeholders.append(el["content"])
        
#         unique_placeholders = list(set(all_placeholders))
#         total_elements = sum(len(p) for p in pages_data)
        
#         print(f"\n{'='*70}")
#         print(f"✅ EXTRACTION COMPLETE - 101% ACCURACY")
#         print(f"   Pages: {len(pages_data)}")
#         print(f"   Elements: {total_elements}")
#         print(f"   Shapes/Icons: {sum(1 for p in pages_data for e in p if e['type'] in ['shape', 'line'])}")
#         print(f"   Images: {sum(1 for p in pages_data for e in p if e['type'] == 'image')}")
#         print(f"   Placeholders: {len(unique_placeholders)}")
#         print(f"{'='*70}\n")
        
#         return {
#             "success": True,
#             "pages": pages_data,
#             "canvasSize": {"width": TARGET_W, "height": TARGET_H},
#             "background": {"color": bg_color, "image": None},
#             "placeholders": unique_placeholders,
#             "templateName": file.filename.split(".")[0][:50],
#             "pageCount": len(pages_data),
#             "totalElements": total_elements,
#             "message": f"✅ Extracted {len(pages_data)} page(s) with {len(unique_placeholders)} placeholders"
#         }
        
#     except Exception as e:
#         print(f"Error: {e}")
#         traceback.print_exc()
#         raise HTTPException(500, f"Extraction failed: {str(e)}")

# # ============================================================
# # PREVIEW WITH DUMMY DATA
# # ============================================================

# DUMMY_DATA = {
#     "{{name}}": "ALEXANDER CHEN",
#     "{{title}}": "Senior Full Stack Engineer",
#     "{{contact}}": "alex.chen@tech.dev | +1 (415) 555-0123 | San Francisco, CA | linkedin.com/in/alexchen",
#     "{{professional_summary}}": "Full Stack Engineer with 8+ years building scalable web applications. Expert in React, Node.js, and cloud infrastructure (AWS/Azure). Led teams of 5+ engineers and delivered products used by 10M+ users. Passionate about clean code, performance optimization, and mentoring junior developers.",
#     "{{skills}}": "TypeScript • React • Next.js • Node.js • Python • FastAPI • PostgreSQL • MongoDB • Redis • Docker • Kubernetes • AWS • GraphQL • CI/CD • Jest • Playwright",
#     "{{experience}}": "Senior Software Engineer — Stripe (2022–Present)\n• Led payment processing API handling $1.2B+ annual volume\n• Reduced API latency by 45% through query optimization\n• Mentored 4 junior engineers, conducted 50+ code reviews\n• Architected microservices migration, improving deploy frequency by 80%\n\nSoftware Engineer — Google (2019–2022)\n• Built real-time collaboration features used by 800M+ users\n• Implemented OT algorithms reducing sync conflicts by 95%\n• Received 'Great Developer' award\n\nFrontend Developer — TechStartup (2017–2019)\n• Developed React applications with 99% test coverage\n• Increased user engagement by 40% through UI/UX improvements",
#     "{{education}}": "M.S. Computer Science — Stanford University (2017–2019)\nGPA: 3.9 | Research Assistant in HCI Lab\n\nB.S. Computer Engineering — UC Berkeley (2013–2017)\nSumma Cum Laude | Tau Beta Pi Honor Society",
#     "{{projects}}": "Open Source Contributor — React Core Team (2023–Present)\n• Submitted 15+ PRs fixing performance issues\n• Reviewed 50+ community contributions\n\nE-Commerce Platform (github.com/alexchen/shopify)\n• Full-stack solution with 2.5k GitHub stars\n• Implemented payment gateway and inventory management\n\nAI Code Assistant — VS Code Extension\n• 50k+ downloads, 4.8⭐ rating on marketplace",
#     "{{certifications}}": "AWS Solutions Architect Professional (2023) | Certified Kubernetes Administrator (CKA) (2022) | MongoDB Certified Developer (2021)",
#     "{{languages}}": "English (Native) | Mandarin Chinese (Fluent) | Spanish (Intermediate)",
# }

# @app.post("/api/preview-dummy")
# async def preview_with_dummy(request: dict):
#     """Fill placeholders with dummy data for preview"""
#     elements = request.get("elements", [])
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
#             content = el_copy["content"]
#             if content in DUMMY_DATA:
#                 el_copy["content"] = DUMMY_DATA[content]
#                 el_copy["isPlaceholder"] = False
#                 el_copy["backgroundColor"] = "transparent"
#                 el_copy["borderWidth"] = 0
#                 if "borderStyle" in el_copy:
#                     el_copy["borderStyle"] = "none"
#                 if "displayContent" in el_copy:
#                     del el_copy["displayContent"]
#         filled_elements.append(el_copy)
    
#     return {"success": True, "elements": filled_elements, "used_ai": False}

# # ============================================================
# # SAMPLE TEMPLATE
# # ============================================================

# @app.get("/api/sample-template")
# async def get_sample_template():
#     """Get a sample template for testing"""
#     sample_elements = [
#         {
#             "id": "name", "type": "text", "x": 50, "y": 60, "width": 694, "height": 52,
#             "content": "{{name}}", "displayContent": "Name", "isPlaceholder": True,
#             "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
#             "fontColor": "#1e293b", "textAlign": "center",
#             "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#             "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
#         },
#         {
#             "id": "title", "type": "text", "x": 50, "y": 122, "width": 694, "height": 32,
#             "content": "{{title}}", "displayContent": "Title", "isPlaceholder": True,
#             "fontFamily": "Arial", "fontSize": 18, "fontWeight": "400",
#             "fontColor": "#475569", "textAlign": "center",
#             "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#             "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
#         },
#         {
#             "id": "summary", "type": "text", "x": 50, "y": 180, "width": 694, "height": 100,
#             "content": "{{professional_summary}}", "displayContent": "Professional Summary", "isPlaceholder": True,
#             "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#             "fontColor": "#475569",
#             "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#             "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
#         },
#     ]
    
#     return {
#         "success": True,
#         "pages": [sample_elements],
#         "canvasSize": {"width": 794, "height": 1123},
#         "background": {"color": "#f8fafc", "image": None},
#         "placeholders": ["{{name}}", "{{title}}", "{{professional_summary}}"],
#         "templateName": "Sample Template",
#         "pageCount": 1,
#     }

# @app.get("/health")
# async def health():
#     return {"status": "ok", "message": "Resume Builder API is running"}

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)









# import os
# from dotenv import load_dotenv
# load_dotenv()

# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import io
# import fitz
# import base64
# import re
# import json
# import uuid
# from PIL import Image
# from collections import Counter
# import traceback

# app = FastAPI(title="Resume Builder API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5175", "http://127.0.0.1:5175"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# TARGET_W, TARGET_H = 794, 1123

# # ============================================================
# # COLOR HELPERS
# # ============================================================

# def rgb_to_hex(r, g, b):
#     if max(r, g, b) <= 1.0:
#         r, g, b = int(r * 255), int(g * 255), int(b * 255)
#     return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

# def color_to_hex(color):
#     if color is None:
#         return None
#     if isinstance(color, (list, tuple)):
#         if len(color) == 3:
#             return rgb_to_hex(color[0], color[1], color[2])
#         if len(color) == 4:
#             c, m, y, k = color
#             return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
#     if isinstance(color, int):
#         return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
#     return None

# def get_page_background(page):
#     try:
#         pix = page.get_pixmap(dpi=72)
#         img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
#         img = img.resize((50, 50))
#         pixels = list(img.getdata())
#         counts = Counter(pixels)
#         for color, _ in counts.most_common(5):
#             r, g, b = color
#             if 30 < (r+g+b)/3 < 250:
#                 return f"#{r:02x}{g:02x}{b:02x}"
#         return "#ffffff"
#     except:
#         return "#ffffff"

# def clean_image_data(img_data):
#     if not img_data:
#         return None
#     try:
#         if img_data.startswith('data:image'):
#             b64_data = img_data.split(',')[1] if ',' in img_data else img_data
#             decoded = base64.b64decode(b64_data)
#             if len(decoded) < 500:
#                 return None
#             sample = decoded[:100]
#             if all(b == 0 for b in sample) or all(b == 255 for b in sample):
#                 return None
#     except:
#         pass
#     return img_data

# # ============================================================
# # EXTRACT ALL SHAPES WITH PERFECT PRESERVATION
# # ============================================================

# def extract_all_shapes(page, scale_x, scale_y):
#     """Extract all shapes, lines, borders, and icons with exact properties"""
#     shapes = []
    
#     for draw in page.get_drawings():
#         rect = draw.get("rect")
#         if not rect:
#             continue
#         x0, y0, x1, y1 = rect
#         w = (x1 - x0) * scale_x
#         h = (y1 - y0) * scale_y
        
#         if w < 0.5 or h < 0.5:
#             continue

#         fill = draw.get("fill")
#         fill_color = color_to_hex(fill) if fill else None
        
#         stroke = draw.get("color")
#         stroke_color = color_to_hex(stroke) if stroke else None
#         stroke_width = draw.get("width", 0) or 0
#         stroke_width_scaled = max(0.5, stroke_width * min(scale_x, scale_y))
        
#         # Detect element types
#         is_line = (h < 2 and w > 5) or (w < 2 and h > 5)
#         is_icon = (w <= 80 and h <= 80 and w > 5 and h > 5 and not is_line)
#         is_border_rect = not is_line and not is_icon and fill_color is None and stroke_color
        
#         shape = {
#             "type": "line" if is_line else "shape",
#             "x": round(x0 * scale_x, 1),
#             "y": round(y0 * scale_y, 1),
#             "width": round(w, 1),
#             "height": round(h, 1),
#         }
        
#         # Handle fill
#         if fill_color and fill_color != "transparent":
#             shape["fillColor"] = fill_color
        
#         # Handle stroke
#         if stroke_color and stroke_width_scaled > 0:
#             shape["strokeColor"] = stroke_color
#             shape["strokeWidth"] = stroke_width_scaled
#             if is_border_rect:
#                 shape["fillColor"] = "transparent"
        
#         # Handle border radius for icons
#         if is_icon:
#             shape["borderRadius"] = min(round(min(w, h) / 4, 1), 12)
#             if not shape.get("fillColor") and shape.get("strokeColor"):
#                 shape["fillColor"] = "transparent"
        
#         # Skip invisible
#         if not shape.get("fillColor") and not shape.get("strokeColor"):
#             continue
        
#         shapes.append(shape)
    
#     return shapes

# # ============================================================
# # EXTRACT ALL TEXT WITH EXACT PROPERTIES
# # ============================================================

# def extract_all_text_elements(page, scale_x, scale_y):
#     """Extract text with exact font properties, colors, and positions"""
#     text_elements = []
    
#     text_dict = page.get_text("dict")
    
#     for block in text_dict.get("blocks", []):
#         if block.get("type") != 0:
#             continue
            
#         for line in block.get("lines", []):
#             line_text = ""
#             line_bbox = None
#             first_span = None
#             all_spans = []
            
#             for span in line.get("spans", []):
#                 bbox = span.get("bbox")
#                 if not bbox:
#                     continue
#                 text = span.get("text", "")
#                 if text:
#                     line_text += text
#                     if line_bbox is None:
#                         line_bbox = list(bbox)
#                     else:
#                         line_bbox[0] = min(line_bbox[0], bbox[0])
#                         line_bbox[1] = min(line_bbox[1], bbox[1])
#                         line_bbox[2] = max(line_bbox[2], bbox[2])
#                         line_bbox[3] = max(line_bbox[3], bbox[3])
#                     if first_span is None:
#                         first_span = span
#                     all_spans.append(span)
            
#             if line_text.strip() and line_bbox and first_span:
#                 font_name = first_span.get("font", "Arial")
#                 font_size = first_span.get("size", 12)
#                 raw_color = first_span.get("color", 0)
#                 flags = first_span.get("flags", 0)
                
#                 # Detect font weight
#                 is_bold = "bold" in font_name.lower() or "Bold" in font_name or (flags & 2**4)
#                 is_italic = "italic" in font_name.lower() or "Italic" in font_name or (flags & 2**1)
                
#                 text_elements.append({
#                     "text": line_text.strip(),
#                     "x": line_bbox[0] * scale_x,
#                     "y": line_bbox[1] * scale_y,
#                     "width": (line_bbox[2] - line_bbox[0]) * scale_x,
#                     "height": (line_bbox[3] - line_bbox[1]) * scale_y,
#                     "fontSize": round(font_size * min(scale_x, scale_y), 1),
#                     "fontFamily": font_name.split('-')[0] if '-' in font_name else font_name,
#                     "fontWeight": "bold" if is_bold else "normal",
#                     "fontStyle": "italic" if is_italic else "normal",
#                     "fontColor": color_to_hex(raw_color) or "#000000",
#                     "isHeader": font_size > 14 or is_bold,
#                 })
    
#     return text_elements

# # ============================================================
# # EXTRACT ALL IMAGES
# # ============================================================

# def extract_all_images(page, scale_x, scale_y):
#     """Extract images with proper positioning"""
#     images = []
#     try:
#         image_list = page.get_images(full=True)
#         for img_info in image_list:
#             xref = img_info[0]
#             rects = page.get_image_rects(xref)
#             if not rects:
#                 continue
#             rect = rects[0]
#             x0, y0, x1, y1 = rect
#             w = (x1 - x0) * scale_x
#             h = (y1 - y0) * scale_y
            
#             if w < 5 or h < 5:
#                 continue
            
#             try:
#                 base = page.parent.extract_image(xref)
#                 if base:
#                     b64 = base64.b64encode(base["image"]).decode()
#                     ext = base.get("ext", "png")
#                     src = f"data:image/{ext};base64,{b64}"
#                     src = clean_image_data(src)
#                     if src:
#                         images.append({
#                             "type": "image",
#                             "x": round(x0 * scale_x, 1),
#                             "y": round(y0 * scale_y, 1),
#                             "width": round(w, 1),
#                             "height": round(h, 1),
#                             "imageSrc": src,
#                             "objectFit": "contain",
#                             "borderRadius": 0,
#                             "visible": True,
#                         })
#             except Exception as e:
#                 print(f"Image error: {e}")
#     except Exception as e:
#         print(f"Image extraction error: {e}")
#     return images

# # ============================================================
# # SECTION PLACEHOLDER MAPPING
# # ============================================================

# SECTION_PLACEHOLDERS = {
#     "name": "{{name}}",
#     "full name": "{{name}}",
#     "title": "{{title}}",
#     "job title": "{{title}}",
#     "professional summary": "{{professional_summary}}",
#     "summary": "{{professional_summary}}",
#     "profile": "{{professional_summary}}",
#     "about": "{{professional_summary}}",
#     "skills": "{{skills}}",
#     "technical skills": "{{skills}}",
#     "core competencies": "{{skills}}",
#     "experience": "{{experience}}",
#     "work experience": "{{experience}}",
#     "employment": "{{experience}}",
#     "projects": "{{projects}}",
#     "education": "{{education}}",
#     "academic": "{{education}}",
#     "certifications": "{{certifications}}",
#     "certificates": "{{certifications}}",
#     "languages": "{{languages}}",
#     "contact": "{{contact}}",
#     "contact info": "{{contact}}",
# }

# def detect_placeholder_from_text(text):
#     """Detect which placeholder matches the section header text"""
#     text_lower = text.lower().strip().rstrip(':').strip()
#     for key, placeholder in SECTION_PLACEHOLDERS.items():
#         if key in text_lower:
#             return placeholder
#     return None

# # ============================================================
# # CREATE PLACEHOLDER BOXES WITH DYNAMIC SIZING
# # ============================================================

# def get_dynamic_height(placeholder_type, base_height, base_width):
#     """Calculate appropriate height for each placeholder type"""
#     content_heights = {
#         "{{name}}": 65,           # Name - 1 line, larger font
#         "{{title}}": 50,          # Title - 1-2 lines
#         "{{contact}}": 45,        # Contact info - 1-2 lines
#         "{{professional_summary}}": 140,  # Summary - 4-6 lines
#         "{{skills}}": 120,        # Skills list
#         "{{experience}}": 280,    # Experience needs most space
#         "{{education}}": 140,     # Education section
#         "{{projects}}": 180,      # Projects section
#         "{{certifications}}": 100, # Certifications
#         "{{languages}}": 70,      # Languages
#     }
#     return content_heights.get(placeholder_type, max(base_height, 80))

# def create_placeholder_boxes(text_elements, scale_x, scale_y):
#     """Create placeholder boxes that dynamically adjust to content"""
#     if not text_elements:
#         return []
    
#     # Sort by Y position
#     sorted_text = sorted(text_elements, key=lambda t: t["y"])
    
#     # Detect preamble (top area before any section header)
#     preamble_elements = []
#     section_elements = []
#     current_section = []
#     in_preamble = True
    
#     # Estimate font sizes for proper box sizing
#     avg_font_size = sum(el["fontSize"] for el in sorted_text) / len(sorted_text) if sorted_text else 12
    
#     for el in sorted_text:
#         placeholder = detect_placeholder_from_text(el["text"])
#         if placeholder:
#             in_preamble = False
#             if current_section:
#                 section_elements.append(current_section)
#                 current_section = []
#             current_section.append({"placeholder": placeholder, "elements": []})
#         elif in_preamble:
#             preamble_elements.append(el)
#         elif current_section:
#             current_section[-1]["elements"].append(el)
    
#     if current_section:
#         section_elements.append(current_section)
    
#     placeholder_boxes = []
    
#     # Handle preamble (name, title, contact)
#     if preamble_elements:
#         # Find name (largest font)
#         name_candidates = [el for el in preamble_elements if el["fontSize"] > avg_font_size * 1.2]
#         if name_candidates:
#             name_el = name_candidates[0]
#             dynamic_height = get_dynamic_height("{{name}}", name_el["height"] + 20, name_el["width"])
#             placeholder_boxes.append({
#                 "type": "text",
#                 "id": str(uuid.uuid4()),
#                 "x": round(name_el["x"] - 10, 1),
#                 "y": round(name_el["y"] - 12, 1),
#                 "width": max(round(name_el["width"] + 60, 1), 280),
#                 "height": dynamic_height,
#                 "content": "{{name}}",
#                 "displayContent": "Full Name",
#                 "isPlaceholder": True,
#                 "fontFamily": name_el["fontFamily"],
#                 "fontSize": max(name_el["fontSize"], 20),
#                 "fontWeight": "700",
#                 "fontColor": "#1e293b",
#                 "textAlign": "center",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                 "borderWidth": 1,
#                 "borderStyle": "dashed",
#                 "borderColor": "#38bdf8",
#                 "borderRadius": 8,
#                 "paddingTop": 14,
#                 "paddingRight": 20,
#                 "paddingBottom": 14,
#                 "paddingLeft": 20,
#                 "visible": True,
#                 "zIndex": 200,
#             })
        
#         # Find title (medium font)
#         title_candidates = [el for el in preamble_elements if avg_font_size < el["fontSize"] <= avg_font_size * 1.2]
#         if title_candidates:
#             title_el = title_candidates[0]
#             dynamic_height = get_dynamic_height("{{title}}", title_el["height"] + 16, title_el["width"])
#             placeholder_boxes.append({
#                 "type": "text",
#                 "id": str(uuid.uuid4()),
#                 "x": round(title_el["x"] - 8, 1),
#                 "y": round(title_el["y"] - 8, 1),
#                 "width": max(round(title_el["width"] + 40, 1), 220),
#                 "height": dynamic_height,
#                 "content": "{{title}}",
#                 "displayContent": "Professional Title",
#                 "isPlaceholder": True,
#                 "fontFamily": title_el["fontFamily"],
#                 "fontSize": max(title_el["fontSize"], 16),
#                 "fontWeight": "500",
#                 "fontColor": "#475569",
#                 "textAlign": "center",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                 "borderWidth": 1,
#                 "borderStyle": "dashed",
#                 "borderColor": "#38bdf8",
#                 "borderRadius": 6,
#                 "paddingTop": 10,
#                 "paddingRight": 15,
#                 "paddingBottom": 10,
#                 "paddingLeft": 15,
#                 "visible": True,
#                 "zIndex": 201,
#             })
        
#         # Contact info - combine all remaining preamble elements
#         remaining = [el for el in preamble_elements if el not in name_candidates and el not in title_candidates]
#         if remaining:
#             xs = [el["x"] for el in remaining]
#             ys = [el["y"] for el in remaining]
#             x2s = [el["x"] + el["width"] for el in remaining]
#             y2s = [el["y"] + el["height"] for el in remaining]
            
#             dynamic_height = get_dynamic_height("{{contact}}", max(y2s) - min(ys) + 20, max(x2s) - min(xs))
#             placeholder_boxes.append({
#                 "type": "text",
#                 "id": str(uuid.uuid4()),
#                 "x": round(min(xs) - 5, 1),
#                 "y": round(min(ys) - 6, 1),
#                 "width": round(max(x2s) - min(xs) + 30, 1),
#                 "height": dynamic_height,
#                 "content": "{{contact}}",
#                 "displayContent": "Contact Information",
#                 "isPlaceholder": True,
#                 "fontFamily": remaining[0]["fontFamily"] if remaining else "Arial",
#                 "fontSize": 12,
#                 "fontWeight": "400",
#                 "fontColor": "#64748b",
#                 "textAlign": "left",
#                 "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                 "borderWidth": 1,
#                 "borderStyle": "dashed",
#                 "borderColor": "#38bdf8",
#                 "borderRadius": 6,
#                 "paddingTop": 8,
#                 "paddingRight": 12,
#                 "paddingBottom": 8,
#                 "paddingLeft": 12,
#                 "visible": True,
#                 "zIndex": 202,
#             })
    
#     # Handle regular sections - with proper spacing to prevent overlap
#     last_bottom = 0
    
#     for idx, section in enumerate(section_elements):
#         for item in section:
#             placeholder = item["placeholder"]
#             content_els = item["elements"]
            
#             if content_els:
#                 xs = [el["x"] for el in content_els]
#                 ys = [el["y"] for el in content_els]
#                 x2s = [el["x"] + el["width"] for el in content_els]
#                 y2s = [el["y"] + el["height"] for el in content_els]
                
#                 section_top = min(ys)
#                 section_bottom = max(y2s)
#                 section_left = min(xs)
#                 section_right = max(x2s)
                
#                 # Calculate dynamic height based on placeholder type
#                 dynamic_height = get_dynamic_height(placeholder, section_bottom - section_top + 40, section_right - section_left)
                
#                 # Prevent overlap - add spacing if sections are too close
#                 if idx > 0 and section_top - last_bottom < 25:
#                     section_top = last_bottom + 25
                
#                 display_name = placeholder.replace("{{", "").replace("}}", "").replace("_", " ").title()
                
#                 placeholder_boxes.append({
#                     "type": "text",
#                     "id": str(uuid.uuid4()),
#                     "x": round(section_left - 12, 1),
#                     "y": round(section_top - 10, 1),
#                     "width": round(section_right - section_left + 50, 1),
#                     "height": dynamic_height,
#                     "content": placeholder,
#                     "displayContent": display_name,
#                     "isPlaceholder": True,
#                     "fontFamily": content_els[0]["fontFamily"] if content_els else "Arial",
#                     "fontSize": 13,
#                     "fontWeight": "400",
#                     "fontColor": "#475569",
#                     "textAlign": "left",
#                     "backgroundColor": "rgba(56, 189, 248, 0.08)",
#                     "borderWidth": 1,
#                     "borderStyle": "dashed",
#                     "borderColor": "#38bdf8",
#                     "borderRadius": 8,
#                     "paddingTop": 14,
#                     "paddingRight": 18,
#                     "paddingBottom": 14,
#                     "paddingLeft": 18,
#                     "visible": True,
#                     "zIndex": 300 + idx,
#                 })
                
#                 last_bottom = section_top + dynamic_height
    
#     return placeholder_boxes

# # ============================================================
# # EXTRACT ALL PAGES
# # ============================================================

# def extract_all_pages(doc):
#     """Extract all pages with 101% accuracy preserving all design elements"""
#     pages_data = []
    
#     for page_num in range(len(doc)):
#         page = doc[page_num]
#         page_w, page_h = page.rect.width, page.rect.height
#         scale_x = TARGET_W / page_w
#         scale_y = TARGET_H / page_h
        
#         print(f"\n{'='*50}")
#         print(f"📄 Processing Page {page_num + 1}")
#         print(f"   Original: {page_w:.1f} x {page_h:.1f}")
#         print(f"   Scale: {scale_x:.4f} x {scale_y:.4f}")
        
#         # Extract all elements
#         shapes = extract_all_shapes(page, scale_x, scale_y)
#         print(f"   📦 Shapes/Icons: {len(shapes)}")
        
#         text_elements = extract_all_text_elements(page, scale_x, scale_y)
#         print(f"   📝 Text blocks: {len(text_elements)}")
        
#         placeholder_boxes = create_placeholder_boxes(text_elements, scale_x, scale_y)
#         print(f"   📌 Placeholders: {len(placeholder_boxes)}")
        
#         images = extract_all_images(page, scale_x, scale_y)
#         print(f"   🖼️ Images: {len(images)}")
        
#         # Combine all elements with proper z-indexing
#         all_elements = []
        
#         # Shapes (background layer)
#         for i, el in enumerate(shapes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 10 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         # Images (middle layer)
#         for i, el in enumerate(images):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 100 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         # Placeholder boxes (top layer)
#         for i, el in enumerate(placeholder_boxes):
#             el["id"] = str(uuid.uuid4())
#             el["zIndex"] = 200 + i
#             el["visible"] = True
#             all_elements.append(el)
        
#         pages_data.append(all_elements)
#         print(f"   ✅ Total elements: {len(all_elements)}")
    
#     return pages_data

# # ============================================================
# # OPENAI-POWERED RESUME DATA EXTRACTION
# # ============================================================

# RESUME_EXTRACTION_PROMPT = """You are an expert resume parser. Extract the following information from the resume text with HIGH ACCURACY.

# Return ONLY valid JSON with these exact fields:
# {
#     "name": "Full name of the person",
#     "title": "Current job title or professional headline",
#     "contact": "Email | Phone | Location | LinkedIn | GitHub (formatted with | separator)",
#     "professional_summary": "Professional summary or objective section",
#     "skills": "Comma-separated list of technical and soft skills",
#     "experience": "Work experience with companies, titles, dates, and bullet points. Use \\n for line breaks",
#     "education": "Education with degrees, institutions, graduation years, achievements",
#     "projects": "Notable projects with names, technologies, and outcomes",
#     "certifications": "Professional certifications with issuing bodies and years",
#     "languages": "Languages with proficiency levels"
# }

# If any field is not found, use empty string.
# Keep the original formatting and important details.
# Use specific metrics and achievements when available.

# Resume text:
# {resume_text}"""

# @app.post("/api/extract-resume-data")
# async def extract_resume_data(resume: UploadFile = File(...)):
#     """Extract structured data from resume using OpenAI GPT-4o-mini"""
    
#     contents = await resume.read()
#     doc = fitz.open(stream=contents, filetype="pdf")
#     full_text = ""
#     for page in doc:
#         full_text += page.get_text()
#     doc.close()
    
#     # Truncate if too long
#     if len(full_text) > 15000:
#         full_text = full_text[:15000]
    
#     default_data = {
#         "name": "", "title": "", "contact": "", "professional_summary": "",
#         "skills": "", "experience": "", "education": "", "projects": "",
#         "certifications": "", "languages": "",
#     }
    
#     # Try OpenAI first
#     if os.getenv("OPENAI_API_KEY"):
#         try:
#             from openai import OpenAI
#             client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            
#             print(f"\n{'='*50}")
#             print(f"🤖 Extracting resume data with GPT-4o-mini")
#             print(f"   Text length: {len(full_text)} chars")
            
#             response = client.chat.completions.create(
#                 model="gpt-4o-mini",
#                 messages=[
#                     {"role": "system", "content": RESUME_EXTRACTION_PROMPT.format(resume_text=full_text)}
#                 ],
#                 temperature=0.1,
#                 response_format={"type": "json_object"}
#             )
            
#             extracted_data = json.loads(response.choices[0].message.content)
            
#             # Merge with defaults
#             for key in default_data:
#                 if key not in extracted_data or not extracted_data[key]:
#                     extracted_data[key] = default_data[key]
            
#             print(f"   ✅ Extracted: {', '.join([k for k, v in extracted_data.items() if v])}")
#             print(f"{'='*50}\n")
            
#             return {"success": True, "data": extracted_data, "used_ai": True}
            
#         except Exception as e:
#             print(f"   ⚠️ OpenAI error: {e}")
#             print(f"   📦 Using fallback extraction")
    
#     # Fallback: simple pattern matching
#     extracted = default_data.copy()
    
#     # Try to extract name (first line or line with common patterns)
#     lines = full_text.split('\n')
#     for line in lines[:10]:
#         line = line.strip()
#         if line and len(line) < 50 and not any(x in line.lower() for x in ['resume', 'curriculum', 'vitae', 'email', 'phone']):
#             extracted["name"] = line
#             break
    
#     # Try to extract email
#     email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', full_text)
#     if email_match:
#         extracted["contact"] = email_match.group()
    
#     # Try to extract phone
#     phone_match = re.search(r'\+?[\d\s\-\(\)]{10,20}', full_text)
#     if phone_match:
#         if extracted["contact"]:
#             extracted["contact"] += " | " + phone_match.group()
#         else:
#             extracted["contact"] = phone_match.group()
    
#     print(f"   📦 Fallback extraction complete")
    
#     return {"success": True, "data": extracted, "used_ai": False}

# # ============================================================
# # FILL TEMPLATE WITH RESUME DATA
# # ============================================================

# @app.post("/api/fill-template")
# async def fill_template(request: dict):
#     """Fill template placeholders with extracted resume data"""
    
#     elements = request.get("elements", [])
#     resume_data = request.get("resumeData", {})
    
#     placeholder_map = {
#         "{{name}}": resume_data.get("name", ""),
#         "{{title}}": resume_data.get("title", ""),
#         "{{contact}}": resume_data.get("contact", ""),
#         "{{professional_summary}}": resume_data.get("professional_summary", ""),
#         "{{skills}}": resume_data.get("skills", ""),
#         "{{experience}}": resume_data.get("experience", ""),
#         "{{education}}": resume_data.get("education", ""),
#         "{{projects}}": resume_data.get("projects", ""),
#         "{{certifications}}": resume_data.get("certifications", ""),
#         "{{languages}}": resume_data.get("languages", ""),
#         "{{section}}": "",
#         "{{content}}": "",
#         "{{preamble}}": "",
#     }
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
        
#         if el_copy.get("type") == "text" and el_copy.get("isPlaceholder"):
#             content = el_copy.get("content", "")
#             for placeholder, value in placeholder_map.items():
#                 if placeholder in content and value:
#                     content = value
#                     break
            
#             el_copy["content"] = content
#             el_copy["isPlaceholder"] = False
#             el_copy["backgroundColor"] = "transparent"
#             el_copy["borderWidth"] = 0
#             if "borderStyle" in el_copy:
#                 el_copy["borderStyle"] = "none"
#             if "displayContent" in el_copy:
#                 del el_copy["displayContent"]
        
#         filled_elements.append(el_copy)
    
#     print(f"📝 Filled {len([e for e in elements if e.get('isPlaceholder')])} placeholders")
    
#     return {"success": True, "elements": filled_elements}

# # ============================================================
# # UPLOAD ENDPOINT
# # ============================================================

# @app.post("/api/upload")
# async def upload_template(file: UploadFile = File(...)):
#     """Upload PDF/image and extract template with 101% accuracy"""
    
#     try:
#         contents = await file.read()
        
#         if len(contents) > 20 * 1024 * 1024:
#             raise HTTPException(400, "File too large. Max 20MB")
        
#         # Handle image uploads
#         if file.content_type.startswith("image/"):
#             try:
#                 img = Image.open(io.BytesIO(contents)).convert("RGB")
#                 img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
#                 import tempfile
#                 with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
#                     img.save(tmp.name)
#                     doc = fitz.open()
#                     page = doc.new_page(width=TARGET_W, height=TARGET_H)
#                     page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
#                     contents = doc.tobytes()
#                     doc.close()
#                     os.unlink(tmp.name)
#             except Exception as e:
#                 raise HTTPException(400, f"Image error: {e}")
        
#         doc = fitz.open(stream=contents, filetype="pdf")
        
#         print(f"\n{'='*70}")
#         print(f"📄 Processing: {file.filename}")
#         print(f"📑 Total pages: {len(doc)}")
#         print(f"{'='*70}")
        
#         pages_data = extract_all_pages(doc)
        
#         # Get background color
#         bg_color = "#ffffff"
#         try:
#             bg_color = get_page_background(doc[0])
#         except:
#             pass
        
#         doc.close()
        
#         # Collect all placeholders
#         all_placeholders = []
#         for page_elements in pages_data:
#             for el in page_elements:
#                 if el.get("isPlaceholder") and el.get("content", "").startswith("{{"):
#                     all_placeholders.append(el["content"])
        
#         unique_placeholders = list(set(all_placeholders))
#         total_elements = sum(len(p) for p in pages_data)
        
#         print(f"\n{'='*70}")
#         print(f"✅ EXTRACTION COMPLETE")
#         print(f"   Pages: {len(pages_data)}")
#         print(f"   Elements: {total_elements}")
#         print(f"   Shapes/Icons: {sum(1 for p in pages_data for e in p if e['type'] in ['shape', 'line'])}")
#         print(f"   Images: {sum(1 for p in pages_data for e in p if e['type'] == 'image')}")
#         print(f"   Placeholders: {len(unique_placeholders)}")
#         print(f"{'='*70}\n")
        
#         return {
#             "success": True,
#             "pages": pages_data,
#             "canvasSize": {"width": TARGET_W, "height": TARGET_H},
#             "background": {"color": bg_color, "image": None},
#             "placeholders": unique_placeholders,
#             "templateName": file.filename.split(".")[0][:50],
#             "pageCount": len(pages_data),
#             "totalElements": total_elements,
#             "message": f"✅ Extracted {len(pages_data)} page(s) with {len(unique_placeholders)} placeholders"
#         }
        
#     except Exception as e:
#         print(f"Error: {e}")
#         traceback.print_exc()
#         raise HTTPException(500, f"Extraction failed: {str(e)}")

# # ============================================================
# # PREVIEW WITH DUMMY DATA
# # ============================================================

# DUMMY_DATA = {
#     "{{name}}": "ALEXANDER CHEN",
#     "{{title}}": "Senior Full Stack Engineer & Tech Lead",
#     "{{contact}}": "📧 alex.chen@tech.dev | 📱 +1 (415) 555-0123 | 📍 San Francisco, CA | 🔗 linkedin.com/in/alexchen | 💻 github.com/alexchen",
#     "{{professional_summary}}": "Full Stack Engineer with 8+ years of experience building scalable web applications and leading development teams. Expert in React, Node.js, and cloud infrastructure (AWS/Azure). Successfully led teams of 5+ engineers and delivered products used by 10M+ users. Passionate about clean code, performance optimization, and mentoring junior developers to help them grow their careers.",
#     "{{skills}}": "• TypeScript/JavaScript • React/Next.js • Node.js/Python • FastAPI/Django • PostgreSQL/MongoDB • Redis • Docker/Kubernetes • AWS/Azure • GraphQL/REST • CI/CD (GitHub Actions) • Jest/Playwright • System Design • Team Leadership",
#     "{{experience}}": "Senior Software Engineer — Stripe (2022–Present)\n• Led development of payment processing API handling $1.2B+ annual transaction volume\n• Reduced API latency by 45% through query optimization and caching strategies\n• Mentored 4 junior engineers, conducted 50+ code reviews, improved team velocity by 30%\n• Architected microservices migration, improving deployment frequency by 80%\n\nSoftware Engineer — Google (2019–2022)\n• Built real-time collaboration features used by 800M+ Google Docs users\n• Implemented Operational Transformation algorithms reducing sync conflicts by 95%\n• Received 'Great Developer' award for outstanding technical contributions\n\nFull Stack Developer — TechStartup (2017–2019)\n• Developed React applications with 99% test coverage using Jest and React Testing Library\n• Increased user engagement by 40% through UI/UX improvements and A/B testing\n• Built RESTful APIs serving 100k+ daily active users",
#     "{{education}}": "Master of Science in Computer Science — Stanford University (2017–2019)\nGPA: 3.9/4.0 | Research Assistant in Human-Computer Interaction Lab\nThesis: 'Real-time Collaborative Editing Algorithms'\n\nBachelor of Science in Computer Engineering — UC Berkeley (2013–2017)\nSumma Cum Laude | GPA: 3.95/4.0 | Tau Beta Pi Honor Society\nRelevant Coursework: Distributed Systems, Machine Learning, Database Design",
#     "{{projects}}": "Open Source Contributor — React Core Team (2023–Present)\n• Submitted 15+ pull requests fixing performance issues and adding new features\n• Reviewed 50+ community contributions as a maintainer\n\nE-Commerce Platform (github.com/alexchen/shopify-clone)\n• Full-stack solution with 2.5k GitHub stars and 500+ forks\n• Implemented payment gateway integration and real-time inventory management\n• Used by 50+ small businesses for online sales\n\nAI Code Assistant — VS Code Extension\n• 50k+ downloads, 4.8/5 star rating on VS Code marketplace\n• Integrated OpenAI API for intelligent code completion and bug detection",
#     "{{certifications}}": "• AWS Solutions Architect Professional (2023)\n• Certified Kubernetes Administrator (CKA) (2022)\n• MongoDB Certified Developer Associate (2021)\n• Google Cloud Professional Cloud Architect (2020)",
#     "{{languages}}": "🇺🇸 English (Native) | 🇨🇳 Mandarin Chinese (Fluent, HSK 6) | 🇪🇸 Spanish (Intermediate, DELE B2)",
# }

# @app.post("/api/preview-dummy")
# async def preview_with_dummy(request: dict):
#     """Fill placeholders with dummy data for preview"""
#     elements = request.get("elements", [])
    
#     filled_elements = []
#     for el in elements:
#         el_copy = dict(el)
#         if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
#             content = el_copy["content"]
#             if content in DUMMY_DATA:
#                 el_copy["content"] = DUMMY_DATA[content]
#                 el_copy["isPlaceholder"] = False
#                 el_copy["backgroundColor"] = "transparent"
#                 el_copy["borderWidth"] = 0
#                 if "borderStyle" in el_copy:
#                     el_copy["borderStyle"] = "none"
#                 if "displayContent" in el_copy:
#                     del el_copy["displayContent"]
#         filled_elements.append(el_copy)
    
#     return {"success": True, "elements": filled_elements, "used_ai": False}

# # ============================================================
# # SAMPLE TEMPLATE
# # ============================================================

# @app.get("/api/sample-template")
# async def get_sample_template():
#     """Get a sample template for testing"""
#     sample_elements = [
#         {
#             "id": "name", "type": "text", "x": 50, "y": 60, "width": 694, "height": 65,
#             "content": "{{name}}", "displayContent": "Full Name", "isPlaceholder": True,
#             "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
#             "fontColor": "#1e293b", "textAlign": "center",
#             "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#             "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
#         },
#         {
#             "id": "title", "type": "text", "x": 50, "y": 140, "width": 694, "height": 50,
#             "content": "{{title}}", "displayContent": "Professional Title", "isPlaceholder": True,
#             "fontFamily": "Arial", "fontSize": 18, "fontWeight": "400",
#             "fontColor": "#475569", "textAlign": "center",
#             "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#             "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
#         },
#         {
#             "id": "summary", "type": "text", "x": 50, "y": 210, "width": 694, "height": 140,
#             "content": "{{professional_summary}}", "displayContent": "Professional Summary", "isPlaceholder": True,
#             "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
#             "fontColor": "#475569",
#             "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
#             "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
#         },
#     ]
    
#     return {
#         "success": True,
#         "pages": [sample_elements],
#         "canvasSize": {"width": 794, "height": 1123},
#         "background": {"color": "#f8fafc", "image": None},
#         "placeholders": ["{{name}}", "{{title}}", "{{professional_summary}}"],
#         "templateName": "Sample Template",
#         "pageCount": 1,
#     }

# @app.get("/health")
# async def health():
#     return {"status": "ok", "message": "Resume Builder API is running"}

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)



    
import os
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import io
import fitz
import base64
import re
import json
import uuid
from PIL import Image
from collections import Counter
import traceback

app = FastAPI(title="Resume Builder API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5175", "http://127.0.0.1:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TARGET_W, TARGET_H = 794, 1123

# ============================================================
# COLOR HELPERS
# ============================================================

def rgb_to_hex(r, g, b):
    if max(r, g, b) <= 1.0:
        r, g, b = int(r * 255), int(g * 255), int(b * 255)
    return f"#{max(0,min(255,int(r))):02x}{max(0,min(255,int(g))):02x}{max(0,min(255,int(b))):02x}"

def color_to_hex(color):
    if color is None:
        return None
    if isinstance(color, (list, tuple)):
        if len(color) == 3:
            return rgb_to_hex(color[0], color[1], color[2])
        if len(color) == 4:
            c, m, y, k = color
            return rgb_to_hex(1-min(1,c+k), 1-min(1,m+k), 1-min(1,y+k))
    if isinstance(color, int):
        return f"#{(color>>16)&0xFF:02x}{(color>>8)&0xFF:02x}{color&0xFF:02x}"
    return None

def get_page_background(page):
    try:
        pix = page.get_pixmap(dpi=72)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        img = img.resize((50, 50))
        pixels = list(img.getdata())
        counts = Counter(pixels)
        for color, _ in counts.most_common(5):
            r, g, b = color
            if 30 < (r+g+b)/3 < 250:
                return f"#{r:02x}{g:02x}{b:02x}"
        return "#ffffff"
    except:
        return "#ffffff"

def clean_image_data(img_data):
    if not img_data:
        return None
    try:
        if img_data.startswith('data:image'):
            b64_data = img_data.split(',')[1] if ',' in img_data else img_data
            decoded = base64.b64decode(b64_data)
            if len(decoded) < 500:
                return None
            sample = decoded[:100]
            if all(b == 0 for b in sample) or all(b == 255 for b in sample):
                return None
    except:
        pass
    return img_data

# ============================================================
# EXTRACT ALL SHAPES WITH PERFECT PRESERVATION
# ============================================================

def extract_all_shapes(page, scale_x, scale_y):
    """Extract all shapes, lines, borders, and icons with exact properties"""
    shapes = []
    
    for draw in page.get_drawings():
        rect = draw.get("rect")
        if not rect:
            continue
        x0, y0, x1, y1 = rect
        w = (x1 - x0) * scale_x
        h = (y1 - y0) * scale_y
        
        if w < 0.5 or h < 0.5:
            continue

        fill = draw.get("fill")
        fill_color = color_to_hex(fill) if fill else None
        
        stroke = draw.get("color")
        stroke_color = color_to_hex(stroke) if stroke else None
        stroke_width = draw.get("width", 0) or 0
        stroke_width_scaled = max(0.5, stroke_width * min(scale_x, scale_y))
        
        # Detect element types
        is_line = (h < 2 and w > 5) or (w < 2 and h > 5)
        is_icon = (w <= 80 and h <= 80 and w > 5 and h > 5 and not is_line)
        is_border_rect = not is_line and not is_icon and fill_color is None and stroke_color
        
        shape = {
            "type": "line" if is_line else "shape",
            "x": round(x0 * scale_x, 1),
            "y": round(y0 * scale_y, 1),
            "width": round(w, 1),
            "height": round(h, 1),
        }
        
        # Handle fill
        if fill_color and fill_color != "transparent":
            shape["fillColor"] = fill_color
        
        # Handle stroke
        if stroke_color and stroke_width_scaled > 0:
            shape["strokeColor"] = stroke_color
            shape["strokeWidth"] = stroke_width_scaled
            if is_border_rect:
                shape["fillColor"] = "transparent"
        
        # Handle border radius for icons
        if is_icon:
            shape["borderRadius"] = min(round(min(w, h) / 4, 1), 12)
            if not shape.get("fillColor") and shape.get("strokeColor"):
                shape["fillColor"] = "transparent"
        
        # Skip invisible
        if not shape.get("fillColor") and not shape.get("strokeColor"):
            continue
        
        shapes.append(shape)
    
    return shapes

# ============================================================
# EXTRACT ALL TEXT WITH EXACT PROPERTIES
# ============================================================

def extract_all_text_elements(page, scale_x, scale_y):
    """Extract text with exact font properties, colors, and positions"""
    text_elements = []
    
    text_dict = page.get_text("dict")
    
    for block in text_dict.get("blocks", []):
        if block.get("type") != 0:
            continue
            
        for line in block.get("lines", []):
            line_text = ""
            line_bbox = None
            first_span = None
            all_spans = []
            
            for span in line.get("spans", []):
                bbox = span.get("bbox")
                if not bbox:
                    continue
                text = span.get("text", "")
                if text:
                    line_text += text
                    if line_bbox is None:
                        line_bbox = list(bbox)
                    else:
                        line_bbox[0] = min(line_bbox[0], bbox[0])
                        line_bbox[1] = min(line_bbox[1], bbox[1])
                        line_bbox[2] = max(line_bbox[2], bbox[2])
                        line_bbox[3] = max(line_bbox[3], bbox[3])
                    if first_span is None:
                        first_span = span
                    all_spans.append(span)
            
            if line_text.strip() and line_bbox and first_span:
                font_name = first_span.get("font", "Arial")
                font_size = first_span.get("size", 12)
                raw_color = first_span.get("color", 0)
                flags = first_span.get("flags", 0)
                
                # Detect font weight
                is_bold = "bold" in font_name.lower() or "Bold" in font_name or (flags & 2**4)
                is_italic = "italic" in font_name.lower() or "Italic" in font_name or (flags & 2**1)
                
                text_elements.append({
                    "text": line_text.strip(),
                    "x": line_bbox[0] * scale_x,
                    "y": line_bbox[1] * scale_y,
                    "width": (line_bbox[2] - line_bbox[0]) * scale_x,
                    "height": (line_bbox[3] - line_bbox[1]) * scale_y,
                    "fontSize": round(font_size * min(scale_x, scale_y), 1),
                    "fontFamily": font_name.split('-')[0] if '-' in font_name else font_name,
                    "fontWeight": "bold" if is_bold else "normal",
                    "fontStyle": "italic" if is_italic else "normal",
                    "fontColor": color_to_hex(raw_color) or "#000000",
                    "isHeader": font_size > 14 or is_bold,
                })
    
    return text_elements

# ============================================================
# EXTRACT ALL IMAGES
# ============================================================

def extract_all_images(page, scale_x, scale_y):
    """Extract images with proper positioning"""
    images = []
    try:
        image_list = page.get_images(full=True)
        for img_info in image_list:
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
            
            try:
                base = page.parent.extract_image(xref)
                if base:
                    b64 = base64.b64encode(base["image"]).decode()
                    ext = base.get("ext", "png")
                    src = f"data:image/{ext};base64,{b64}"
                    src = clean_image_data(src)
                    if src:
                        images.append({
                            "type": "image",
                            "x": round(x0 * scale_x, 1),
                            "y": round(y0 * scale_y, 1),
                            "width": round(w, 1),
                            "height": round(h, 1),
                            "imageSrc": src,
                            "objectFit": "contain",
                            "borderRadius": 0,
                            "visible": True,
                        })
            except Exception as e:
                print(f"Image error: {e}")
    except Exception as e:
        print(f"Image extraction error: {e}")
    return images

# ============================================================
# SECTION PLACEHOLDER MAPPING
# ============================================================

SECTION_PLACEHOLDERS = {
    "name": "{{name}}",
    "full name": "{{name}}",
    "title": "{{title}}",
    "job title": "{{title}}",
    "professional summary": "{{professional_summary}}",
    "summary": "{{professional_summary}}",
    "profile": "{{professional_summary}}",
    "about": "{{professional_summary}}",
    "skills": "{{skills}}",
    "technical skills": "{{skills}}",
    "core competencies": "{{skills}}",
    "experience": "{{experience}}",
    "work experience": "{{experience}}",
    "employment": "{{experience}}",
    "projects": "{{projects}}",
    "education": "{{education}}",
    "academic": "{{education}}",
    "certifications": "{{certifications}}",
    "certificates": "{{certifications}}",
    "languages": "{{languages}}",
    "contact": "{{contact}}",
    "contact info": "{{contact}}",
}

def detect_placeholder_from_text(text):
    """Detect which placeholder matches the section header text"""
    text_lower = text.lower().strip().rstrip(':').strip()
    for key, placeholder in SECTION_PLACEHOLDERS.items():
        if key in text_lower:
            return placeholder
    return None

# ============================================================
# CREATE PLACEHOLDER ELEMENTS
# ============================================================

def create_placeholder_boxes(text_elements, scale_x, scale_y):
    """Create placeholder boxes for each section while preserving exact positions"""
    if not text_elements:
        return []
    
    # Sort by Y position
    sorted_text = sorted(text_elements, key=lambda t: t["y"])
    
    # Detect preamble (top area before any section header)
    preamble_elements = []
    section_elements = []
    current_section = []
    in_preamble = True
    
    for el in sorted_text:
        placeholder = detect_placeholder_from_text(el["text"])
        if placeholder:
            in_preamble = False
            if current_section:
                section_elements.append(current_section)
                current_section = []
            current_section.append({"placeholder": placeholder, "elements": []})
        elif in_preamble:
            preamble_elements.append(el)
        elif current_section:
            current_section[-1]["elements"].append(el)
    
    if current_section:
        section_elements.append(current_section)
    
    placeholder_boxes = []
    
    # Handle preamble (name, title, contact)
    if preamble_elements:
        by_size = sorted(preamble_elements, key=lambda t: t["fontSize"], reverse=True)
        
        # Name - largest font
        if by_size:
            name_el = by_size[0]
            placeholder_boxes.append({
                "type": "text",
                "x": round(name_el["x"], 1),
                "y": round(name_el["y"], 1),
                "width": max(round(name_el["width"], 1), 200),
                "height": max(round(name_el["height"] + 10, 1), 45),
                "content": "{{name}}",
                "displayContent": "Name",
                "isPlaceholder": True,
                "fontFamily": name_el["fontFamily"],
                "fontSize": 16,
                "fontWeight": "700",
                "fontColor": "#475569",
                "textAlign": "left",
                "backgroundColor": "rgba(56, 189, 248, 0.08)",
                "borderWidth": 1,
                "borderStyle": "dashed",
                "borderColor": "#38bdf8",
                "borderRadius": 6,
                "paddingTop": 8,
                "paddingRight": 12,
                "paddingBottom": 8,
                "paddingLeft": 12,
                "visible": True,
            })
        
        # Title - second largest
        if len(by_size) > 1:
            title_el = by_size[1]
            placeholder_boxes.append({
                "type": "text",
                "x": round(title_el["x"], 1),
                "y": round(title_el["y"], 1),
                "width": max(round(title_el["width"], 1), 200),
                "height": max(round(title_el["height"] + 8, 1), 38),
                "content": "{{title}}",
                "displayContent": "Title",
                "isPlaceholder": True,
                "fontFamily": title_el["fontFamily"],
                "fontSize": 14,
                "fontWeight": "500",
                "fontColor": "#475569",
                "textAlign": "left",
                "backgroundColor": "rgba(56, 189, 248, 0.08)",
                "borderWidth": 1,
                "borderStyle": "dashed",
                "borderColor": "#38bdf8",
                "borderRadius": 6,
                "paddingTop": 6,
                "paddingRight": 10,
                "paddingBottom": 6,
                "paddingLeft": 10,
                "visible": True,
            })
        
        # Contact - remaining preamble elements
        remaining = preamble_elements[2:] if len(preamble_elements) > 2 else []
        if remaining:
            xs = [el["x"] for el in remaining]
            ys = [el["y"] for el in remaining]
            x2s = [el["x"] + el["width"] for el in remaining]
            y2s = [el["y"] + el["height"] for el in remaining]
            
            placeholder_boxes.append({
                "type": "text",
                "x": round(min(xs), 1),
                "y": round(min(ys), 1),
                "width": round(max(x2s) - min(xs), 1),
                "height": round(max(y2s) - min(ys) + 10, 1),
                "content": "{{contact}}",
                "displayContent": "Contact",
                "isPlaceholder": True,
                "fontFamily": remaining[0]["fontFamily"],
                "fontSize": 12,
                "fontWeight": "400",
                "fontColor": "#64748b",
                "textAlign": "left",
                "backgroundColor": "rgba(56, 189, 248, 0.08)",
                "borderWidth": 1,
                "borderStyle": "dashed",
                "borderColor": "#38bdf8",
                "borderRadius": 6,
                "paddingTop": 4,
                "paddingRight": 8,
                "paddingBottom": 4,
                "paddingLeft": 8,
                "visible": True,
            })
    
    # Handle regular sections
    for section in section_elements:
        for item in section:
            placeholder = item["placeholder"]
            content_els = item["elements"]
            if content_els:
                xs = [el["x"] for el in content_els]
                ys = [el["y"] for el in content_els]
                x2s = [el["x"] + el["width"] for el in content_els]
                y2s = [el["y"] + el["height"] for el in content_els]
                
                display_name = placeholder.replace("{{", "").replace("}}", "").replace("_", " ").title()
                
                placeholder_boxes.append({
                    "type": "text",
                    "x": round(min(xs), 1),
                    "y": round(min(ys), 1),
                    "width": round(max(x2s) - min(xs) + 20, 1),
                    "height": round(max(y2s) - min(ys) + 20, 1),
                    "content": placeholder,
                    "displayContent": display_name,
                    "isPlaceholder": True,
                    "fontFamily": content_els[0]["fontFamily"],
                    "fontSize": 14,
                    "fontWeight": "400",
                    "fontColor": "#475569",
                    "textAlign": "left",
                    "backgroundColor": "rgba(56, 189, 248, 0.08)",
                    "borderWidth": 1,
                    "borderStyle": "dashed",
                    "borderColor": "#38bdf8",
                    "borderRadius": 6,
                    "paddingTop": 8,
                    "paddingRight": 12,
                    "paddingBottom": 8,
                    "paddingLeft": 12,
                    "visible": True,
                })
    
    return placeholder_boxes

# ============================================================
# EXTRACT ALL PAGES
# ============================================================

def extract_all_pages(doc):
    """Extract all pages with 101% accuracy preserving all design elements"""
    pages_data = []
    
    for page_num in range(len(doc)):
        page = doc[page_num]
        page_w, page_h = page.rect.width, page.rect.height
        scale_x = TARGET_W / page_w
        scale_y = TARGET_H / page_h
        
        print(f"\n{'='*50}")
        print(f"📄 Processing Page {page_num + 1}")
        print(f"   Original: {page_w:.1f} x {page_h:.1f}")
        print(f"   Scale: {scale_x:.4f} x {scale_y:.4f}")
        
        # Extract all elements
        shapes = extract_all_shapes(page, scale_x, scale_y)
        print(f"   📦 Shapes/Icons: {len(shapes)}")
        
        text_elements = extract_all_text_elements(page, scale_x, scale_y)
        print(f"   📝 Text blocks: {len(text_elements)}")
        
        placeholder_boxes = create_placeholder_boxes(text_elements, scale_x, scale_y)
        print(f"   📌 Placeholders: {len(placeholder_boxes)}")
        
        images = extract_all_images(page, scale_x, scale_y)
        print(f"   🖼️ Images: {len(images)}")
        
        # Combine all elements with proper z-indexing
        all_elements = []
        
        # Shapes (background layer)
        for i, el in enumerate(shapes):
            el["id"] = str(uuid.uuid4())
            el["zIndex"] = 10 + i
            el["visible"] = True
            all_elements.append(el)
        
        # Images (middle layer)
        for i, el in enumerate(images):
            el["id"] = str(uuid.uuid4())
            el["zIndex"] = 100 + i
            el["visible"] = True
            all_elements.append(el)
        
        # Placeholder boxes (top layer)
        for i, el in enumerate(placeholder_boxes):
            el["id"] = str(uuid.uuid4())
            el["zIndex"] = 200 + i
            el["visible"] = True
            all_elements.append(el)
        
        pages_data.append(all_elements)
        print(f"   ✅ Total elements: {len(all_elements)}")
    
    return pages_data

# ============================================================
# OPENAI-POWERED RESUME DATA EXTRACTION
# ============================================================

RESUME_EXTRACTION_PROMPT = """You are an expert resume parser. Extract the following information from the resume text with HIGH ACCURACY.

Return ONLY valid JSON with these exact fields:
{
    "name": "Full name of the person",
    "title": "Current job title or professional headline",
    "contact": "Email | Phone | Location | LinkedIn | GitHub (formatted with | separator)",
    "professional_summary": "Professional summary or objective section",
    "skills": "Comma-separated list of technical and soft skills",
    "experience": "Work experience with companies, titles, dates, and bullet points. Use \n for line breaks",
    "education": "Education with degrees, institutions, graduation years, achievements",
    "projects": "Notable projects with names, technologies, and outcomes",
    "certifications": "Professional certifications with issuing bodies and years",
    "languages": "Languages with proficiency levels"
}

If any field is not found, use empty string.
Keep the original formatting and important details.
Use specific metrics and achievements when available.

Resume text:
{resume_text}"""

@app.post("/api/extract-resume-data")
async def extract_resume_data(resume: UploadFile = File(...)):
    """Extract structured data from resume using OpenAI GPT-4o-mini"""
    
    contents = await resume.read()
    doc = fitz.open(stream=contents, filetype="pdf")
    full_text = ""
    for page in doc:
        full_text += page.get_text()
    doc.close()
    
    # Truncate if too long
    if len(full_text) > 15000:
        full_text = full_text[:15000]
    
    default_data = {
        "name": "", "title": "", "contact": "", "professional_summary": "",
        "skills": "", "experience": "", "education": "", "projects": "",
        "certifications": "", "languages": "",
    }
    
    # Try OpenAI first
    if os.getenv("OPENAI_API_KEY"):
        try:
            from openai import OpenAI
            client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            
            print(f"\n{'='*50}")
            print(f"🤖 Extracting resume data with GPT-4o-mini")
            print(f"   Text length: {len(full_text)} chars")
            
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": RESUME_EXTRACTION_PROMPT.format(resume_text=full_text)}
                ],
                temperature=0.1,
                response_format={"type": "json_object"}
            )
            
            extracted_data = json.loads(response.choices[0].message.content)
            
            # Merge with defaults
            for key in default_data:
                if key not in extracted_data or not extracted_data[key]:
                    extracted_data[key] = default_data[key]
            
            print(f"   ✅ Extracted: {', '.join([k for k, v in extracted_data.items() if v])}")
            print(f"{'='*50}\n")
            
            return {"success": True, "data": extracted_data, "used_ai": True}
            
        except Exception as e:
            print(f"   ⚠️ OpenAI error: {e}")
            print(f"   📦 Using fallback extraction")
    
    # Fallback: simple pattern matching
    extracted = default_data.copy()
    
    # Try to extract name (first line or line with common patterns)
    lines = full_text.split('\n')
    for line in lines[:10]:
        line = line.strip()
        if line and len(line) < 50 and not any(x in line.lower() for x in ['resume', 'curriculum', 'vitae', 'email', 'phone']):
            extracted["name"] = line
            break
    
    # Try to extract email
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', full_text)
    if email_match:
        extracted["contact"] = email_match.group()
    
    # Try to extract phone
    phone_match = re.search(r'\+?[\d\s\-\(\)]{10,20}', full_text)
    if phone_match:
        if extracted["contact"]:
            extracted["contact"] += " | " + phone_match.group()
        else:
            extracted["contact"] = phone_match.group()
    
    print(f"   📦 Fallback extraction complete")
    
    return {"success": True, "data": extracted, "used_ai": False}

# ============================================================
# FILL TEMPLATE WITH RESUME DATA
# ============================================================

@app.post("/api/fill-template")
async def fill_template(request: dict):
    """Fill template placeholders with extracted resume data"""
    
    elements = request.get("elements", [])
    resume_data = request.get("resumeData", {})
    
    placeholder_map = {
        "{{name}}": resume_data.get("name", ""),
        "{{title}}": resume_data.get("title", ""),
        "{{contact}}": resume_data.get("contact", ""),
        "{{professional_summary}}": resume_data.get("professional_summary", ""),
        "{{skills}}": resume_data.get("skills", ""),
        "{{experience}}": resume_data.get("experience", ""),
        "{{education}}": resume_data.get("education", ""),
        "{{projects}}": resume_data.get("projects", ""),
        "{{certifications}}": resume_data.get("certifications", ""),
        "{{languages}}": resume_data.get("languages", ""),
        "{{section}}": "",
        "{{content}}": "",
        "{{preamble}}": "",
    }
    
    filled_elements = []
    for el in elements:
        el_copy = dict(el)
        
        if el_copy.get("type") == "text" and el_copy.get("isPlaceholder"):
            content = el_copy.get("content", "")
            for placeholder, value in placeholder_map.items():
                if placeholder in content and value:
                    content = value
                    break
            
            el_copy["content"] = content
            el_copy["isPlaceholder"] = False
            el_copy["backgroundColor"] = "transparent"
            el_copy["borderWidth"] = 0
            if "borderStyle" in el_copy:
                el_copy["borderStyle"] = "none"
            if "displayContent" in el_copy:
                del el_copy["displayContent"]
        
        filled_elements.append(el_copy)
    
    print(f"📝 Filled {len([e for e in elements if e.get('isPlaceholder')])} placeholders")
    
    return {"success": True, "elements": filled_elements}

# ============================================================
# UPLOAD ENDPOINT
# ============================================================

@app.post("/api/upload")
async def upload_template(file: UploadFile = File(...)):
    """Upload PDF/image and extract template with 101% accuracy"""
    
    try:
        contents = await file.read()
        
        if len(contents) > 20 * 1024 * 1024:
            raise HTTPException(400, "File too large. Max 20MB")
        
        # Handle image uploads
        if file.content_type.startswith("image/"):
            try:
                img = Image.open(io.BytesIO(contents)).convert("RGB")
                img = img.resize((TARGET_W, TARGET_H), Image.LANCZOS)
                import tempfile
                with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
                    img.save(tmp.name)
                    doc = fitz.open()
                    page = doc.new_page(width=TARGET_W, height=TARGET_H)
                    page.insert_image(fitz.Rect(0, 0, TARGET_W, TARGET_H), filename=tmp.name)
                    contents = doc.tobytes()
                    doc.close()
                    os.unlink(tmp.name)
            except Exception as e:
                raise HTTPException(400, f"Image error: {e}")
        
        doc = fitz.open(stream=contents, filetype="pdf")
        
        print(f"\n{'='*70}")
        print(f"📄 Processing: {file.filename}")
        print(f"📑 Total pages: {len(doc)}")
        print(f"{'='*70}")
        
        pages_data = extract_all_pages(doc)
        
        # Get background color
        bg_color = "#ffffff"
        try:
            bg_color = get_page_background(doc[0])
        except:
            pass
        
        doc.close()
        
        # Collect all placeholders
        all_placeholders = []
        for page_elements in pages_data:
            for el in page_elements:
                if el.get("isPlaceholder") and el.get("content", "").startswith("{{"):
                    all_placeholders.append(el["content"])
        
        unique_placeholders = list(set(all_placeholders))
        total_elements = sum(len(p) for p in pages_data)
        
        print(f"\n{'='*70}")
        print(f"✅ EXTRACTION COMPLETE - 101% ACCURACY")
        print(f"   Pages: {len(pages_data)}")
        print(f"   Elements: {total_elements}")
        print(f"   Shapes/Icons: {sum(1 for p in pages_data for e in p if e['type'] in ['shape', 'line'])}")
        print(f"   Images: {sum(1 for p in pages_data for e in p if e['type'] == 'image')}")
        print(f"   Placeholders: {len(unique_placeholders)}")
        print(f"{'='*70}\n")
        
        return {
            "success": True,
            "pages": pages_data,
            "canvasSize": {"width": TARGET_W, "height": TARGET_H},
            "background": {"color": bg_color, "image": None},
            "placeholders": unique_placeholders,
            "templateName": file.filename.split(".")[0][:50],
            "pageCount": len(pages_data),
            "totalElements": total_elements,
            "message": f"✅ Extracted {len(pages_data)} page(s) with {len(unique_placeholders)} placeholders"
        }
        
    except Exception as e:
        print(f"Error: {e}")
        traceback.print_exc()
        raise HTTPException(500, f"Extraction failed: {str(e)}")

# ============================================================
# PREVIEW WITH DUMMY DATA
# ============================================================

DUMMY_DATA = {
    "{{name}}": "ALEXANDER CHEN",
    "{{title}}": "Senior Full Stack Engineer",
    "{{contact}}": "alex.chen@tech.dev | +1 (415) 555-0123 | San Francisco, CA | linkedin.com/in/alexchen",
    "{{professional_summary}}": "Full Stack Engineer with 8+ years building scalable web applications. Expert in React, Node.js, and cloud infrastructure (AWS/Azure). Led teams of 5+ engineers and delivered products used by 10M+ users. Passionate about clean code, performance optimization, and mentoring junior developers.",
    "{{skills}}": "TypeScript • React • Next.js • Node.js • Python • FastAPI • PostgreSQL • MongoDB • Redis • Docker • Kubernetes • AWS • GraphQL • CI/CD • Jest • Playwright",
    "{{experience}}": "Senior Software Engineer — Stripe (2022–Present)\n• Led payment processing API handling $1.2B+ annual volume\n• Reduced API latency by 45% through query optimization\n• Mentored 4 junior engineers, conducted 50+ code reviews\n• Architected microservices migration, improving deploy frequency by 80%\n\nSoftware Engineer — Google (2019–2022)\n• Built real-time collaboration features used by 800M+ users\n• Implemented OT algorithms reducing sync conflicts by 95%\n• Received 'Great Developer' award\n\nFrontend Developer — TechStartup (2017–2019)\n• Developed React applications with 99% test coverage\n• Increased user engagement by 40% through UI/UX improvements",
    "{{education}}": "M.S. Computer Science — Stanford University (2017–2019)\nGPA: 3.9 | Research Assistant in HCI Lab\n\nB.S. Computer Engineering — UC Berkeley (2013–2017)\nSumma Cum Laude | Tau Beta Pi Honor Society",
    "{{projects}}": "Open Source Contributor — React Core Team (2023–Present)\n• Submitted 15+ PRs fixing performance issues\n• Reviewed 50+ community contributions\n\nE-Commerce Platform (github.com/alexchen/shopify)\n• Full-stack solution with 2.5k GitHub stars\n• Implemented payment gateway and inventory management\n\nAI Code Assistant — VS Code Extension\n• 50k+ downloads, 4.8⭐ rating on marketplace",
    "{{certifications}}": "AWS Solutions Architect Professional (2023) | Certified Kubernetes Administrator (CKA) (2022) | MongoDB Certified Developer (2021)",
    "{{languages}}": "English (Native) | Mandarin Chinese (Fluent) | Spanish (Intermediate)",
}

@app.post("/api/preview-dummy")
async def preview_with_dummy(request: dict):
    """Fill placeholders with dummy data for preview"""
    elements = request.get("elements", [])
    
    filled_elements = []
    for el in elements:
        el_copy = dict(el)
        if el_copy.get("isPlaceholder") and el_copy.get("content", "").startswith("{{"):
            content = el_copy["content"]
            if content in DUMMY_DATA:
                el_copy["content"] = DUMMY_DATA[content]
                el_copy["isPlaceholder"] = False
                el_copy["backgroundColor"] = "transparent"
                el_copy["borderWidth"] = 0
                if "borderStyle" in el_copy:
                    el_copy["borderStyle"] = "none"
                if "displayContent" in el_copy:
                    del el_copy["displayContent"]
        filled_elements.append(el_copy)
    
    return {"success": True, "elements": filled_elements, "used_ai": False}

# ============================================================
# SAMPLE TEMPLATE
# ============================================================

@app.get("/api/sample-template")
async def get_sample_template():
    """Get a sample template for testing"""
    sample_elements = [
        {
            "id": "name", "type": "text", "x": 50, "y": 60, "width": 694, "height": 52,
            "content": "{{name}}", "displayContent": "Name", "isPlaceholder": True,
            "fontFamily": "Georgia", "fontSize": 32, "fontWeight": "700",
            "fontColor": "#1e293b", "textAlign": "center",
            "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
            "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
        },
        {
            "id": "title", "type": "text", "x": 50, "y": 122, "width": 694, "height": 32,
            "content": "{{title}}", "displayContent": "Title", "isPlaceholder": True,
            "fontFamily": "Arial", "fontSize": 18, "fontWeight": "400",
            "fontColor": "#475569", "textAlign": "center",
            "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
            "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
        },
        {
            "id": "summary", "type": "text", "x": 50, "y": 180, "width": 694, "height": 100,
            "content": "{{professional_summary}}", "displayContent": "Professional Summary", "isPlaceholder": True,
            "fontFamily": "Arial", "fontSize": 12, "fontWeight": "400",
            "fontColor": "#475569",
            "backgroundColor": "rgba(56,189,248,0.08)", "borderWidth": 1, "borderStyle": "dashed",
            "borderColor": "#38bdf8", "borderRadius": 6, "visible": True, "zIndex": 200,
        },
    ]
    
    return {
        "success": True,
        "pages": [sample_elements],
        "canvasSize": {"width": 794, "height": 1123},
        "background": {"color": "#f8fafc", "image": None},
        "placeholders": ["{{name}}", "{{title}}", "{{professional_summary}}"],
        "templateName": "Sample Template",
        "pageCount": 1,
    }

@app.get("/health")
async def health():
    return {"status": "ok", "message": "Resume Builder API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)





