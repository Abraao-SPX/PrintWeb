#!/usr/bin/env python3
"""
PrintWeb - Headless PDF Generator (Sem Docker)
Utiliza o motor nativo do Mozilla Firefox (Cairo / CSS Paged Media) via Marionette.
Dispensa completamente o uso de Docker, Spring Boot ou PostgreSQL.

Uso:
    python3 scripts/generate-pdf.py <arquivo.html> [saida.pdf]
"""

import sys
import os
import time
import json
import base64
import socket
import tempfile
import subprocess

def generate_pdf(input_html_path: str, output_pdf_path: str = None) -> str:
    if not os.path.exists(input_html_path):
        raise FileNotFoundError(f"Arquivo de entrada não encontrado: {input_html_path}")

    if not output_pdf_path:
        base, _ = os.path.splitext(input_html_path)
        output_pdf_path = f"{base}.pdf"

    abs_html_path = os.path.abspath(input_html_path)
    abs_output_path = os.path.abspath(output_pdf_path)

    temp_profile = tempfile.mkdtemp(prefix="printweb_ff_")
    
    # Inicia Firefox em modo headless com interface Marionette ativa
    proc = subprocess.Popen([
        '/usr/lib64/firefox/firefox' if os.path.exists('/usr/lib64/firefox/firefox') else 'firefox',
        '--headless',
        '--profile', temp_profile,
        '--marionette',
        'about:blank'
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    sock = None
    try:
        # Aguarda porta 2828 do Marionette abrir
        for _ in range(20):
            try:
                sock = socket.socket()
                sock.connect(('127.0.0.1', 2828))
                break
            except Exception:
                time.sleep(0.3)

        if not sock:
            raise RuntimeError("Não foi possível conectar ao Firefox Marionette na porta 2828.")

        def send_msg(msg_id: int, cmd: str, params: dict):
            payload = json.dumps([0, msg_id, cmd, params])
            wire = f"{len(payload)}:{payload}".encode("utf-8")
            sock.sendall(wire)

        def recv_msg() -> dict:
            length_str = b""
            while True:
                c = sock.recv(1)
                if c == b":":
                    break
                length_str += c
            length = int(length_str.decode("utf-8"))
            data = b""
            while len(data) < length:
                data += sock.recv(length - len(data))
            return json.loads(data.decode("utf-8"))

        # Handshake inicial
        recv_msg()

        # Inicia sessão WebDriver
        send_msg(1, "WebDriver:NewSession", {"capabilities": {}})
        recv_msg()

        # Carrega o arquivo HTML local
        send_msg(2, "WebDriver:Navigate", {"url": f"file://{abs_html_path}"})
        recv_msg()

        # Pausa para renderização de fontes e layout
        time.sleep(1.5)

        # Dispara comando de impressão nativo
        send_msg(3, "WebDriver:Print", {"background": True})
        response = recv_msg()

        pdf_b64 = response[3].get("value", "")
        if not pdf_b64:
            raise RuntimeError("Falha ao obter dados base64 do PDF.")

        pdf_bytes = base64.b64decode(pdf_b64)
        with open(abs_output_path, "wb") as f:
            f.write(pdf_bytes)

        return abs_output_path

    finally:
        if sock:
            sock.close()
        proc.terminate()
        proc.wait()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python3 scripts/generate-pdf.py <arquivo.html> [saida.pdf]")
        sys.exit(1)

    html_file = sys.argv[1]
    out_file = sys.argv[2] if len(sys.argv) > 2 else None
    
    try:
        pdf_path = generate_pdf(html_file, out_file)
        print(f"✅ PDF gerado com sucesso em: {pdf_path}")
    except Exception as e:
        print(f"❌ Erro ao gerar PDF: {e}", file=sys.stderr)
        sys.exit(1)
