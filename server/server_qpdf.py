"""
PDF Password Removal Server - QPDF Version
Uses qpdf command-line tool for maximum compatibility
This is the most reliable method - works with ALL PDFs
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import io
import os
import subprocess
import tempfile
import shutil

app = Flask(__name__)
CORS(app)

def check_qpdf_installed():
    """Check if qpdf is installed"""
    try:
        subprocess.run(['qpdf', '--version'], capture_output=True, check=True)
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        return False

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    qpdf_available = check_qpdf_installed()
    return jsonify({
        'status': 'ok', 
        'message': 'PDF unlock server is running',
        'qpdf_available': qpdf_available,
        'method': 'qpdf' if qpdf_available else 'pikepdf'
    })

@app.route('/api/unlock', methods=['POST'])
def unlock_pdf():
    """
    Unlock a password-protected PDF using qpdf
    Expects: multipart/form-data with 'file' and 'password'
    Returns: Unlocked PDF file
    """
    
    # Check if qpdf is available
    if not check_qpdf_installed():
        return jsonify({
            'error': 'qpdf is not installed. Please install qpdf for best compatibility.',
            'install_instructions': {
                'windows': 'choco install qpdf or download from https://github.com/qpdf/qpdf/releases',
                'mac': 'brew install qpdf',
                'linux': 'sudo apt install qpdf'
            }
        }), 500
    
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        pdf_file = request.files['file']
        password = request.form.get('password', '')
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        # Create temporary files
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as input_file:
            pdf_file.save(input_file.name)
            input_path = input_file.name
        
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as output_file:
            output_path = output_file.name
        
        try:
            # Run qpdf to decrypt
            result = subprocess.run([
                'qpdf',
                f'--password={password}',
                '--decrypt',
                input_path,
                output_path
            ], capture_output=True, text=True, timeout=30)
            
            if result.returncode != 0:
                error_output = result.stderr.lower()
                
                if 'invalid password' in error_output or 'incorrect password' in error_output:
                    return jsonify({'error': 'Incorrect password'}), 401
                else:
                    return jsonify({'error': f'qpdf error: {result.stderr}'}), 500
            
            # Read the unlocked PDF
            with open(output_path, 'rb') as f:
                unlocked_pdf = io.BytesIO(f.read())
            
            unlocked_pdf.seek(0)
            
            return send_file(
                unlocked_pdf,
                mimetype='application/pdf',
                as_attachment=True,
                download_name='unlocked.pdf'
            )
            
        finally:
            # Clean up temporary files
            try:
                os.unlink(input_path)
            except:
                pass
            try:
                os.unlink(output_path)
            except:
                pass
            
    except subprocess.TimeoutExpired:
        return jsonify({'error': 'PDF processing timeout'}), 500
    except Exception as e:
        return jsonify({'error': f'Failed to unlock PDF: {str(e)}'}), 500

# For Vercel serverless function
def handler(request):
    """Vercel serverless function handler"""
    with app.request_context(request.environ):
        try:
            return app.full_dispatch_request()
        except Exception as e:
            return jsonify({'error': str(e)}), 500

# For local development
if __name__ == '__main__':
    print("=" * 60)
    print("PDF Password Removal Server (QPDF Version)")
    print("=" * 60)
    
    if check_qpdf_installed():
        print("✅ qpdf is installed and ready")
        qpdf_version = subprocess.run(['qpdf', '--version'], capture_output=True, text=True)
        print(f"   Version: {qpdf_version.stdout.strip()}")
    else:
        print("❌ qpdf is NOT installed")
        print("   Install:")
        print("   - Windows: choco install qpdf")
        print("   - Mac:     brew install qpdf")
        print("   - Linux:   sudo apt install qpdf")
    
    print("=" * 60)
    print("Server running on: http://localhost:5000")
    print("Health check: http://localhost:5000/api/health")
    print("=" * 60)
    app.run(debug=True, port=5000)
