import os
import json
from typing import List, Dict, Any

# Lokasi file data
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data_ops.json")

# Load data JSON
with open(DATA_PATH, "r", encoding="utf-8") as file:
    MEDICAL_DATA = json.load(file)

def get_medical_data() -> List[Dict[str, Any]]:
    """Mengembalikan seluruh data medis"""
    return MEDICAL_DATA

def search_diagnosis(data: List[Dict[str, Any]], query: str) -> List[Dict[str, Any]]:
    """
    Pencarian diagnosis berdasarkan kata kunci di:
    - dx (diagnosis)
    - sales_item
    - payer
    """
    query = query.lower().strip()
    return [
        item for item in data
        if (
            query in item.get("dx", "").lower()
            or query in item.get("sales_item", "").lower()
            or query in item.get("payer", "").lower()
        )
    ]

def get_diagnosis_stats() -> Dict[str, Any]:
    """Menghitung statistik dasar dari data"""
    data = get_medical_data()
    total_records = len(data)

    # Karena tidak ada patient_name, kita asumsikan tiap record = 1 pasien
    total_patients = total_records

    # Hitung diagnosis unik berdasarkan isi dx
    unique_dx = set()
    for d in data:
        dx_text = d.get("dx", "")
        # Pisahkan per baris jika ada beberapa diagnosis
        for line in dx_text.split("\n"):
            clean_line = line.strip()
            if clean_line:
                unique_dx.add(clean_line)

    total_diagnosis = len(unique_dx)

    # Hitung jumlah record per payer
    payer_counts = {}
    for d in data:
        payer = d.get("payer", "Unknown")
        payer_counts[payer] = payer_counts.get(payer, 0) + 1

    # Hitung diagnosis yang paling sering muncul
    diagnosis_counts = {}
    for d in data:
        dx_text = d.get("dx", "")
        for line in dx_text.split("\n"):
            clean_line = line.strip()
            if clean_line:
                diagnosis_counts[clean_line] = diagnosis_counts.get(clean_line, 0) + 1

    common_diagnosis = sorted(
        diagnosis_counts.items(), key=lambda x: x[1], reverse=True
    )[:10]

    return {
        "total_records": total_records,
        "total_patients": total_patients,
        "total_diagnosis": total_diagnosis,
        "payer_distribution": payer_counts,
        "common_diagnosis": common_diagnosis,
    }
