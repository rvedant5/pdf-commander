"""
PDF Password Removal Server - Smart Multi-Library Version
Tries multiple libraries automatically for maximum compatibility
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import io
import os
import traceback
import tempfile
import subprocess

app = Flask(__name__)
CORS(app)

def check_library(lib_name):
    """Check if a library is installed"""
    try:
        __import__(lib_name)
        return True
    except ImportError:
        return False

def check_qpdf():
    """Check if qpdf command is available"""
    try:
        subprocess.run(['qpdf', '--version'], capture_output=True, check=True)
        return True
    except:
        return False

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    available_methods = {
        'pypdf': check_library('pypdf'),
        'pikepdf': check_library('pikepdf'),
        'cryptography': check_library('cryptography'),
        'qpdf': check_qpdf()
    }
    
    return jsonify({
        'status': 'ok',
        'message': 'PDF unlock server (Smart Multi-Library)',
        'available_methods': available_methods
    })

@app.route('/api/unlock', methods=['POST'])
def unlock_pdf():
    """
    Unlock PDF using the best available method
    Tries: qpdf > pikepdf > pypdf
    """
    temp_input = None
    temp_output = None
    
    try:
        print("\n" + "="*60)
        print("NEW UNLOCK REQUEST (Smart Multi-Library)")
        print("="*60)
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        pdf_file = request.files['file']
        password = request.form.get('password', '')
        
        print(f"File: {pdf_file.filename}")
        print(f"Password length: {len(password)}")
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        pdf_bytes = pdf_file.read()
        print(f"PDF size: {len(pdf_bytes)} bytes")
        
        errors = []
        
        # METHOD 1: Try qpdf first (most reliable)
        if check_qpdf():
            print("\n[Method 1/3] Trying qpdf...")
            try:
                temp_input = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
                temp_input.write(pdf_bytes)
                temp_input.close()
                
                temp_output = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
                temp_output.close()
                
                result = subprocess.run([
                    'qpdf',
                    f'--password={password}',
                    '--decrypt',
                    temp_input.name,
                    temp_output.name
                ], capture_output=True, text=True, timeout=30)
                
                if result.returncode == 0:
                    print("✓ qpdf succeeded!")
                    with open(temp_output.name, 'rb') as f:
                        output_buffer = io.BytesIO(f.read())
                    
                    output_buffer.seek(0)
                    print(f"✓ Success with qpdf - {len(output_buffer.getvalue())} bytes")
                    
                    return send_file(
                        output_buffer,
                        mimetype='application/pdf',
                        as_attachment=True,
                        download_name='unlocked.pdf'
                    )
                else:
                    error_msg = f"qpdf failed: {result.stderr}"
                    print(f"✗ {error_msg}")
                    errors.append(error_msg)
                    
            except Exception as e:
                error_msg = f"qpdf error: {str(e)}"
                print(f"✗ {error_msg}")
                errors.append(error_msg)
            finally:
                if temp_input:
                    try:
                        os.unlink(temp_input.name)
                    except:
                        pass
                if temp_output:
                    try:
                        os.unlink(temp_output.name)
                    except:
                        pass
                temp_input = None
                temp_output = None
        else:
            print("[Method 1/3] qpdf not available, skipping...")
        
        # METHOD 2: Try pikepdf (good for most cases)
        if check_library('pikepdf'):
            print("\n[Method 2/3] Trying pikepdf...")
            try:
                import pikepdf
                
                temp_input = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
                temp_input.write(pdf_bytes)
                temp_input.close()
                
                pdf = pikepdf.open(temp_input.name, password=password)
                print(f"✓ pikepdf opened - {len(pdf.pages)} pages")
                
                temp_output = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
                temp_output.close()
                
                pdf.save(temp_output.name, encryption=False)
                
                with open(temp_output.name, 'rb') as f:
                    output_buffer = io.BytesIO(f.read())
                
                output_buffer.seek(0)
                print(f"✓ Success with pikepdf - {len(output_buffer.getvalue())} bytes")
                
                return send_file(
                    output_buffer,
                    mimetype='application/pdf',
                    as_attachment=True,
                    download_name='unlocked.pdf'
                )
                
            except Exception as e:
                error_msg = f"pikepdf error: {str(e)}"
                print(f"✗ {error_msg}")
                errors.append(error_msg)
            finally:
                if temp_input:
                    try:
                        os.unlink(temp_input.name)
                    except:
                        pass
                if temp_output:
                    try:
                        os.unlink(temp_output.name)
                    except:
                        pass
                temp_input = None
                temp_output = None
        else:
            print("[Method 2/3] pikepdf not available, skipping...")
        
        # METHOD 3: Try pypdf (fallback)
        if check_library('pypdf'):
            print("\n[Method 3/3] Trying pypdf...")
            try:
                from pypdf import PdfReader, PdfWriter
                
                reader = PdfReader(io.BytesIO(pdf_bytes))
                
                if reader.is_encrypted:
                    result = reader.decrypt(password)
                    if result == 0:
                        return jsonify({'error': 'Incorrect password'}), 401
                
                writer = PdfWriter()
                for page in reader.pages:
                    writer.add_page(page)
                
                if reader.metadata:
                    writer.add_metadata(reader.metadata)
                
                output_buffer = io.BytesIO()
                writer.write(output_buffer)
                output_buffer.seek(0)
                
                print(f"✓ Success with pypdf - {len(output_buffer.getvalue())} bytes")
                
                return send_file(
                    output_buffer,
                    mimetype='application/pdf',
                    as_attachment=True,
                    download_name='unlocked.pdf'
                )
                
            except Exception as e:
                error_msg = f"pypdf error: {str(e)}"
                print(f"✗ {error_msg}")
                errors.append(error_msg)
        else:
            print("[Method 3/3] pypdf not available, skipping...")
        
        # All methods failed
        print("\n✗ All methods failed!")
        print("Errors encountered:")
        for i, err in enumerate(errors, 1):
            print(f"  {i}. {err}")
        
        if 'password' in str(errors).lower():
            return jsonify({'error': 'Incorrect password'}), 401
        else:
            return jsonify({
                'error': 'Failed to unlock PDF with all available methods',
                'details': errors
            }), 500
        
    except Exception as e:
        print(f"\n✗ FATAL ERROR: {e}")
        traceback.print_exc()
        return jsonify({'error': f'Server error: {str(e)}'}), 500

if __name__ == '__main__':
    print("=" * 70)
    print("PDF Password Removal Server (Smart Multi-Library)")
    print("=" * 70)
    
    print("\nChecking available methods:")
    
    if check_qpdf():
        print("  ✅ qpdf - Available (BEST - handles all PDFs)")
    else:
        print("  ❌ qpdf - Not installed")
        print("     Install: choco install qpdf (Windows)")
    
    if check_library('pikepdf'):
        print("  ✅ pikepdf - Available (GOOD - handles most PDFs)")
    else:
        print("  ❌ pikepdf - Not installed")
        print("     Install: pip install pikepdf")
    
    if check_library('pypdf'):
        print("  ✅ pypdf - Available (OK - basic support)")
        if check_library('cryptography'):
            print("     ✅ cryptography - Available (AES support enabled)")
        else:
            print("     ❌ cryptography - Not installed (AES won't work)")
            print("        Install: pip install cryptography")
    else:
        print("  ❌ pypdf - Not installed")
        print("     Install: pip install pypdf")
    
    print("\nServer will try methods in order: qpdf → pikepdf → pypdf")
    print("=" * 70)
    print("Server running on: http://localhost:5000")
    print("=" * 70)
    app.run(debug=True, port=5000)
