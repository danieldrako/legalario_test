from playwright.sync_api import sync_playwright
import requests

API_URL = "http://localhost:8000/assistant/summarize"
SEARCH_TERM = "Derecho internacional"


def run_scraper():
    print(f"[*] Iniciando RPA Bot...")
    print(f"[*] Término de búsqueda: '{SEARCH_TERM}'")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        try:
            print("[*] Navegando a Wikipedia...")
            page.goto("https://es.wikipedia.org/")

            print("[*] Realizando búsqueda...")
            page.fill('input[name="search"]', SEARCH_TERM)
            page.press('input[name="search"]', 'Enter')

            page.wait_for_selector('#mw-content-text p')

            paragraphs = page.locator('#mw-content-text p').all()
            target_text = ""

            for p_loc in paragraphs:
                text = p_loc.inner_text().strip()
                if len(text) > 50:
                    target_text = text
                    break

            if not target_text:
                print("[-] Error: No se encontró texto descriptivo.")
                return

            print(f"[+] Texto extraído: {target_text[:100]}...\n")

            print("[*] Enviando texto a la API...")
            try:
                response = requests.post(API_URL, json={"text": target_text})
                if response.status_code == 200:
                    data = response.json()
                    print("\n[+] Respuesta de API guardada exitosamente.")
                    print(f"[*] Resumen: {data.get('summary')}")
                else:
                    print(f"[-] Error en API: HTTP {response.status_code}")
            except requests.exceptions.ConnectionError:
                print("\n[-] Error: El servidor backend no está en ejecución en http://localhost:8000")

        except Exception as e:
            print(f"[-] Ocurrió un error: {e}")
        finally:
            browser.close()
            print("[*] Navegador cerrado. Proceso finalizado.")


if __name__ == "__main__":
    run_scraper()
