from fastapi import APIRouter, UploadFile, File
from PIL import Image
import pytesseract
import io

router = APIRouter(prefix="/ocr", tags=["ocr"])

@router.post("/parse")
async def parse_receipt(file: UploadFile = File(...)):
    contents = await file.read()
    img = Image.open(io.BytesIO(contents))
    text = pytesseract.image_to_string(img)
    # VERY naive: return the full OCR text. You should parse for amount/date/vendor later.
    return {"text": text}
