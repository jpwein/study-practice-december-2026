import os, time, socket
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
base=Path.cwd()
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def serve(app):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(base/app/'dist')))
    Thread(target=server.serve_forever,daemon=True).start()
    return server
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for app in ['01-expo-starter','02-panda-game','03-todo']:
        server=serve(app)
        page=browser.new_page(viewport={'width':480,'height':840}, device_scale_factor=1)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        try:
            page.goto(f'http://127.0.0.1:{server.server_port}', timeout=30000)
            if app.startswith('01'):
                page.get_by_text('Привет, Expo!').wait_for()
                page.get_by_role('button',name='Добавить +1').click()
                page.get_by_role('button',name='Добавить +1').click()
                assert page.get_by_label('Счётчик',exact=True).inner_text()=='2'
                page.screenshot(path=str(base/app/'screenshots'/'web.png'))
                page.get_by_role('button',name='Сбросить').click()
                assert page.get_by_label('Счётчик',exact=True).inner_text()=='0'
            elif app.startswith('02'):
                page.get_by_text('Береги панду!').wait_for()
                page.get_by_role('button',name='Играть').click()
                page.get_by_text('Следи за полем…').wait_for()
                page.screenshot(path=str(base/app/'screenshots'/'web.png'))
                for _ in range(4): page.get_by_role('button',name='Пустая клетка').first.click()
                page.get_by_text('Игра окончена!').wait_for()
            else:
                page.get_by_text('Список дел').wait_for()
                page.get_by_label('Новое дело').fill('Проверить сборку')
                page.get_by_role('button',name='Добавить дело',exact=True).click()
                page.get_by_text('Проверить сборку',exact=True).wait_for()
                page.get_by_role('checkbox').filter(has_text='Проверить сборку').click()
                page.get_by_text('Выполнено 2 из 3').wait_for()
                page.screenshot(path=str(base/app/'screenshots'/'web.png'))
                page.get_by_role('button',name='Удалить Проверить сборку').click()
                page.get_by_text('Выполнено 1 из 2').wait_for()
            assert not errors, errors
            print(app, 'PASS',flush=True)
        finally:
            page.close()
            server.shutdown()
    browser.close()
