@echo off
echo Installing required packages...

pip install fastapi uvicorn python-multipart
pip install opencv-python
pip install pytesseract
pip install pdf2image
pip install Pillow
pip install numpy

echo.
echo Installing PaddleOCR (recommended for better accuracy)...
pip install paddlepaddle paddleocr

echo.
echo Installation complete!
echo Note: You also need to install Tesseract from:
echo https://github.com/UB-Mannheim/tesseract/wiki