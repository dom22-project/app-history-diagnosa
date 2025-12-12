from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from backend.medical_data import get_medical_data, get_diagnosis_stats, search_diagnosis
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

app = Flask(__name__, 
            template_folder=FRONTEND_DIR,
            static_folder=FRONTEND_DIR
            )
CORS(app)

@app.route('/')
def home():
    return render_template('./index.html')

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint for API connectivity"""
    return jsonify({
        "success": True,
        "message": "Backend API is running",
        "status": "healthy",
        "version": "1.0.0"
    })

@app.route('/api/diagnosis', methods=['GET'])
def get_all_diagnosis():
    """Get all diagnosis data with optional filtering"""
    try:
        payer_filter = request.args.get('payer', '').lower()
        search_query = request.args.get('q', '').lower()

        data = get_medical_data()

        # Filter berdasarkan pencarian
        if search_query:
            data = search_diagnosis(data, search_query)

        # Filter berdasarkan payer
        if payer_filter:
            data = [item for item in data if payer_filter in item.get('payer', '').lower()]

        return jsonify({
            "success": True,
            "count": len(data),
            "data": data
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/diagnosis/search', methods=['GET'])
def search_diagnosis_route():
    """Search diagnosis by text with optional payer and item type filters"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({"success": False, "error": "Query parameter 'q' is required"}), 400

        payer_filter = request.args.get('payer', '')
        itemtype_filter = request.args.get('itemtype', '')

        data = get_medical_data()
        results = search_diagnosis(data, query)

        # Apply payer filter if provided
        if payer_filter:
            results = [item for item in results if payer_filter.lower() in item.get('payer', '').lower()]

        # Apply item type filter if provided (exact match, case-insensitive)
        if itemtype_filter:
            results = [item for item in results if item.get('sales_itemtype', '').lower() == itemtype_filter.lower()]

        return jsonify({
            "success": True,
            "query": query,
            "payer_filter": payer_filter if payer_filter else None,
            "itemtype_filter": itemtype_filter if itemtype_filter else None,
            "count": len(results),
            "data": results
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_statistics():
    """Get overall statistics"""
    try:
        stats = get_diagnosis_stats()
        return jsonify({
            "success": True,
            "data": stats
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/diagnosis/grouped', methods=['GET'])
def get_grouped_diagnosis():
    """
    Group diagnosis data by 'dx' line (each condition) and summarize items under it.
    Example:
      "HT" -> [semua record dengan HT]
    """
    try:
        data = get_medical_data()
        grouped = {}

        for item in data:
            dx_text = item.get("dx", "")
            for line in dx_text.split("\n"):
                key = line.strip()
                if not key:
                    continue

                if key not in grouped:
                    grouped[key] = {
                        "diagnosis_name": key,
                        "records": [],
                        "sales_items": set(),
                        "payers": set()
                    }

                grouped[key]["records"].append(item)
                grouped[key]["sales_items"].add(item.get("sales_item", ""))
                grouped[key]["payers"].add(item.get("payer", ""))

        # Konversi set → list agar bisa di-JSON-kan
        for key in grouped:
            grouped[key]["sales_items"] = list(grouped[key]["sales_items"])
            grouped[key]["payers"] = list(grouped[key]["payers"])
            grouped[key]["record_count"] = len(grouped[key]["records"])

        return jsonify({
            "success": True,
            "count": len(grouped),
            "data": grouped
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting Medical History API Server...")
    print("📊 API will be available at: http://localhost:5000")
    print("🔍 Try accessing: http://localhost:5000/api/stats")
    app.run(debug=True, host='0.0.0.0', port=5000)
