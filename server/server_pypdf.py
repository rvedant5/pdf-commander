"""
PDF Password Removal Server - pypdf version
Simpler approach for unusual PDFs
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import io
import os
import traceback

app = Flask(__name__)
CORS(app)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'PDF unlock server (pypdf) is running'})

@app.route('/api/unlock', methods=['POST'])
def unlock_pdf():
    """
    Unlock a password-protected PDF using pypdf
    """
    try:
        print("\n" + "="*50)
        print("NEW UNLOCK REQUEST (pypdf)")
        print("="*50)
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        pdf_file = request.files['file']
        password = request.form.get('password', '')
        
        print(f"File: {pdf_file.filename}")
        print(f"Password length: {len(password)}")
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        # Read PDF
        pdf_bytes = pdf_file.read()
        print(f"PDF size: {len(pdf_bytes)} bytes")
        
        try:
            from pypdf import PdfReader, PdfWriter
            
            print("Opening PDF with pypdf...")
            reader = PdfReader(io.BytesIO(pdf_bytes))
            
            print(f"Is encrypted: {reader.is_encrypted}")
            
            if reader.is_encrypted:
                print("Attempting to decrypt...")
                result = reader.decrypt(password)
                print(f"Decrypt result: {result}")
                
                if result == 0:
                    return jsonify({'error': 'Incorrect password'}), 401
                
                print("✓ Password accepted")
            
            # Get page count
            try:
                num_pages = len(reader.pages)
                print(f"✓ PDF has {num_pages} pages")
            except Exception as page_error:
                print(f"⚠ Could not get page count: {page_error}")
                num_pages = 0
            
            # Create new PDF without encryption
            print("Creating unlocked PDF...")
            writer = PdfWriter()
            
            # Copy all pages
            for i, page in enumerate(reader.pages):
                print(f"  Copying page {i+1}...")
                writer.add_page(page)
            
            # Copy metadata if available
            try:
                if reader.metadata:
                    writer.add_metadata(reader.metadata)
                    print("✓ Metadata copied")
            except:
                pass
            
            # Write to buffer
            output_buffer = io.BytesIO()
            writer.write(output_buffer)
            output_buffer.seek(0)
            
            output_size = len(output_buffer.getvalue())
            print(f"✓ Unlocked PDF created - {output_size} bytes")
            
            return send_file(
                output_buffer,
                mimetype='application/pdf',
                as_attachment=True,
                download_name='unlocked.pdf'
            )
            
        except Exception as e:
            print(f"✗ pypdf error: {e}")
            traceback.print_exc()
            
            if 'password' in str(e).lower() or 'decrypt' in str(e).lower():
                return jsonify({'error': 'Incorrect password or encryption not supported'}), 401
            else:
                return jsonify({'error': f'Failed to process PDF: {str(e)}'}), 500
            
    except Exception as e:
        print(f"✗ FATAL ERROR: {e}")
        traceback.print_exc()
        return jsonify({'error': f'Server error: {str(e)}'}), 500

if __name__ == '__main__':
    print("=" * 60)
    print("PDF Password Removal Server (pypdf)")
    print("=" * 60)
    
    try:
        from pypdf import PdfReader
        print("✓ pypdf is installed")
    except ImportError:
        print("✗ pypdf is NOT installed")
        print("  Run: pip install pypdf")
    
    print("=" * 60)
    print("Server running on: http://localhost:5000")
    print("This version uses pypdf (simpler, may work better)")
    print("=" * 60)
    app.run(debug=True, port=5000)
