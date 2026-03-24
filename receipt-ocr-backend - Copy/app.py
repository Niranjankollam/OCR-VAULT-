import os
import re
import cv2
import numpy as np
import pytesseract
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
CORS(app)

# 1. DATABASE & FILE CONFIGURATION
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'receipts.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

UPLOAD_FOLDER = os.path.join(basedir, 'uploads')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

db = SQLAlchemy(app)

class Receipt(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    merchant = db.Column(db.String(100))
    date = db.Column(db.String(20))
    amount = db.Column(db.Float)
    # --- WARRANTY_EXPIRY COLUMN REMOVED ---
    raw_text = db.Column(db.Text)
    image_path = db.Column(db.String(200))

with app.app_context():
    db.create_all()

# --------------------------------
# IMAGE PREPROCESSING
# --------------------------------

def preprocess_image(image_bytes):
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    dilated_img = cv2.dilate(gray, np.ones((7,7), np.uint8))
    bg_img = cv2.medianBlur(dilated_img, 21)
    diff_img = 255 - cv2.absdiff(gray, bg_img)
    norm_img = cv2.normalize(diff_img, None, alpha=0, beta=255, norm_type=cv2.NORM_MINMAX, dtype=cv2.CV_8UC1)
    
    _, final_img = cv2.threshold(norm_img, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
    return final_img

# --------------------------------
# EXTRACTION HELPERS
# --------------------------------

def extract_amount(text):
    clean_text = text.upper().replace('S', '5').replace('O', '0')
    amounts = re.findall(r'\d+(?:\.\d{2})', clean_text)
    if amounts:
        return float(max(amounts, key=float))
    return 0.0

def extract_merchant(text):
    lines = [line.strip() for line in text.split('\n') if len(line.strip()) > 2]
    for line in lines:
        if re.search('[a-zA-Z]', line):
            return line
    return "Unknown Merchant"

# --------------------------------
# API ROUTES
# --------------------------------

@app.route("/upload", methods=["POST"])
def upload():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]
    image_bytes = file.read()
    
    filename = f"receipt_{datetime.now().strftime('%Y%m%d_%H%M%S')}.jpg"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    
    file.seek(0)
    file.save(filepath)
    
    processed_img = preprocess_image(image_bytes)
    raw_ocr = pytesseract.image_to_string(processed_img, config='--oem 3 --psm 4')

    merchant = extract_merchant(raw_ocr)
    amount = extract_amount(raw_ocr)
    date_str = datetime.now().strftime("%Y-%m-%d")
    # --- WARRANTY EXPIRY CALCULATION REMOVED ---

    new_receipt = Receipt(
        merchant=merchant,
        date=date_str,
        amount=amount,
        # --- WARRANTY_EXPIRY FIELD REMOVED ---
        raw_text=raw_ocr,
        image_path=filepath
    )
    db.session.add(new_receipt)
    db.session.commit()

    return jsonify({
        "id": new_receipt.id,
        "merchant": merchant,
        "amount": amount,
        "date": date_str,
        "raw_text": raw_ocr
    })

@app.route("/receipts", methods=["GET"])
def get_receipts():
    receipts = Receipt.query.order_by(Receipt.id.desc()).all()
    return jsonify([{
        "id": r.id, 
        "merchant": r.merchant, 
        "date": r.date,
        "amount": r.amount,
        # --- WARRANTY_EXPIRY FIELD REMOVED ---
        "raw_text":r.raw_text
    } for r in receipts])

@app.route("/receipts/<int:receipt_id>", methods=["DELETE"])
def delete_receipt(receipt_id):
    receipt = Receipt.query.get(receipt_id)
    if receipt:
        if receipt.image_path and os.path.exists(receipt.image_path):
            try:
                os.remove(receipt.image_path)
            except Exception as e:
                print(f"Error deleting physical file: {e}")

        db.session.delete(receipt)
        db.session.commit()
        return jsonify({"message": "Deleted successfully"}), 200
    
    return jsonify({"error": "Not found"}), 404

if __name__ == "__main__":
    app.run(debug=True, port=5000)