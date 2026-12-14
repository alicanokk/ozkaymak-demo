"""Koltuk düzeni verisini sayfaların okuyacağı dosyaya çevirir.

Kaynak (elle düzenlenen): v6/bilet/duzen/duzen-*.json
Çıktı (elle düzenlenmez):  v6/bilet/duzen/duzenler.js  -> window.OzkDuzenler = { eski: {...}, tourismo: {...} }

Neden ayrı .js: bilet sayfaları ortak.js'i eşzamanlı yükler ve Ozk.kabin'i hemen kullanır; JSON'u
fetch ile okumak akışı eşzamansız yapardı. JSON tek kaynak kalır, .js onun birebir kopyasıdır.

Kullanım:
  python araclar/duzen_derle.py            # duzenler.js'i yeniden yazar
  python araclar/duzen_derle.py --denetle  # şema denetimi + duzenler.js güncel mi (değilse çıkış 1)
"""
import json
import pathlib
import sys

KOK = pathlib.Path(__file__).resolve().parent.parent
KLASOR = KOK / 'v6' / 'bilet' / 'duzen'
CIKTI = KLASOR / 'duzenler.js'
YANLAR = {'tekli', 'ikili-koridor', 'ikili-cam'}
VARSAYILAN = 'eski'


def oku():
    veriler = {}
    for yol in sorted(KLASOR.glob('duzen-*.json')):
        v = json.loads(yol.read_text(encoding='utf-8'))
        kim = v.get('kimlik')
        if yol.stem != 'duzen-' + str(kim):
            raise SystemExit('%s: kimlik alanı dosya adıyla uyuşmuyor (%r)' % (yol.name, kim))
        veriler[kim] = v
    if VARSAYILAN not in veriler:
        raise SystemExit('varsayılan düzen (%s) yok' % VARSAYILAN)
    return veriler


def denetle_sema(kim, v):
    """Biçim hatası: çıkış. Boş (null) alan hata değil: o düzen «hazırlanıyor» sayılır."""
    hata = []
    for alan in ('kimlik', 'ad', 'duzen_metni', 'model', 'model_yolu', 'eksen', 'koltuklar', 'sahne', 'kapilar'):
        if alan not in v:
            hata.append('alan yok: ' + alan)
    ids, dugum, nolar = set(), set(), set()
    for k in v.get('koltuklar', []):
        kid = k.get('id')
        if not kid or kid in ids:
            hata.append('id boş ya da tekrar: %r' % kid)
        ids.add(kid)
        if k.get('yan') not in YANLAR:
            hata.append('%s: yan geçersiz %r' % (kid, k.get('yan')))
        if not isinstance(k.get('sira'), int) or k['sira'] < 1:
            hata.append('%s: sira geçersiz' % kid)
        if not isinstance(k.get('satilabilir'), bool):
            hata.append('%s: satilabilir true/false olmalı' % kid)
        no = k.get('no')
        if no is not None:
            if not isinstance(no, int) or isinstance(no, bool) or no < 1:
                hata.append('%s: no tam sayı ya da null olmalı' % kid)
            elif no in nolar:
                hata.append('%s: no tekrar ediyor (%d)' % (kid, no))
            nolar.add(no)
        kon = k.get('konum') or {}
        for e in ('x', 'y', 'z'):
            if not isinstance(kon.get(e), (int, float)):
                hata.append('%s: konum.%s sayı olmalı' % (kid, e))
        g = k.get('glb_dugum')
        if g:
            if g in dugum:
                hata.append('%s: glb_dugum tekrar (%s)' % (kid, g))
            dugum.add(g)
    if kim == VARSAYILAN:
        if any(k.get('no') is None for k in v['koltuklar']):
            hata.append('varsayılan düzende numarasız koltuk olamaz')
    return hata


def uret(veriler):
    govde = json.dumps(veriler, ensure_ascii=False, separators=(',', ':'), sort_keys=False)
    return ('/* OTOMATİK ÜRETİLDİ: araclar/duzen_derle.py. Elle değiştirme; kaynak v6/bilet/duzen/duzen-*.json. */\n'
            'window.OzkDuzenler = ' + govde + ';\n')


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    veriler = oku()
    tum = []
    for kim, v in veriler.items():
        tum += ['%s: %s' % (kim, h) for h in denetle_sema(kim, v)]
    if tum:
        print('\n'.join(tum))
        raise SystemExit(1)
    metin = uret(veriler)
    if '--denetle' in sys.argv:
        eski = CIKTI.read_text(encoding='utf-8').replace('\r\n', '\n') if CIKTI.exists() else ''
        if eski != metin:
            print('duzenler.js güncel değil: python araclar/duzen_derle.py çalıştır')
            raise SystemExit(1)
        for kim, v in veriler.items():
            sat = [k for k in v['koltuklar'] if k['satilabilir']]
            bos = sum(1 for k in sat if k.get('no') is None)
            print('%s: %d satılabilir koltuk, %d numarasız' % (kim, len(sat), bos))
        print('tamam: şema geçerli, duzenler.js güncel')
        return
    CIKTI.write_text(metin, encoding='utf-8', newline='\n')
    print('yazıldı: %s (%d bayt)' % (CIKTI.relative_to(KOK), len(metin.encode('utf-8'))))


if __name__ == '__main__':
    main()
