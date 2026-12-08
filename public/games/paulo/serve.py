import http.server
import socketserver
import sys
import os
import webbrowser

DEFAULT_PORT = 8080
if len(sys.argv) > 1:
    try:
        DEFAULT_PORT = int(sys.argv[1])
    except ValueError:
        pass

# Ensure we serve from the script's directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class NoCacheHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Disable caching completely to ensure fresh code and assets are always delivered
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True

def start_server():
    port = DEFAULT_PORT
    server = None
    
    # Try preferred port, then try alternatives if occupied
    for try_port in [port, 8085, 8000, 8888]:
        try:
            server = ThreadingTCPServer(("", try_port), NoCacheHTTPRequestHandler)
            port = try_port
            break
        except OSError:
            continue
            
    if not server:
        print("Erro: Não foi possível vincular a nenhuma porta disponível.")
        sys.exit(1)

    url = f"http://localhost:{port}"
    print("=" * 60)
    print("      MINICRAFT 3D - SERVIDOR LOCAL INICIADO COM SUCESSO!")
    print(f"      Acesse no seu navegador: {url}")
    print("=" * 60)
    sys.stdout.flush()
    try:
        webbrowser.open(url)
    except Exception:
        pass
    
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor encerrado.")

if __name__ == '__main__':
    start_server()
