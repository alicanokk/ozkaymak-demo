"""Koltuk düzeni verisini sayfaların okuyacağı dosyaya çevirir.

Kaynak (elle düzenlenen): v6/bilet/duzen/duzen-*.json
Çıktı (elle düzenlenmez):  v6/bilet/duzen/duzenler.js  -> window.OzkDuzenler = { eski: {...}, tourismo: {...} }

Neden ayrı .js: bilet sayfaları ortak.js'i eşzamanlı yükler ve Ozk.kabin'i hemen kullanır; JSON'u
fetch ile okumak akışı eşzamansız yapardı. JSON tek kaynak kalır, .js onun birebir kopyasıdır.

Kullanım:
  python araclar/duzen_derle.py            # duzenler.js'i ve ortak.js içindeki eski düzen yedeğini yeniden yazar
  python araclar/duzen_derle.py --denetle  # şema denetimi + duzenler.js ve ortak.js yedeği güncel mi (değilse çıkış 1)

Yedek: duzenler.js yüklenemezse bayraksız sitenin eski düzeni çalışsın diye 'eski' düzen ortak.js içine de
(YEDEK_BASLA / YEDEK_BITIS işaretleri arasına) aynı kaynaktan yazılır; iki kopya ayrışamaz, --denetle eşitliği doğrular.
"""
import json
import pathlib
import re
import sys

KOK = pathlib.Path(__file__).resolve().parent.parent
KLASOR = KOK / 'v6' / 'bilet' / 'duzen'
CIKTI = KLASOR / 'duzenler.js'
ORTAK = KOK / 'v6' / 'bilet' / 'ortak.js'
YEDEK_RE = re.compile(r'(/\*YEDEK_BASLA\*/)(.*?)(/\*YEDEK_BITIS\*/)', re.S)
YANLAR = {'tekli', 'ikili-koridor', 'ikili-cam'}
VARSAYILAN = 'eski'


def numaralama_hatalari(v):
    """Koltuk numaralaması (numaralamalar + etkin_numaralama) tutarlı mı: her satılabilir koltuk numaralı,
    tekrar yok, bilinmeyen kimlik yok, rehber/satılamaz numarasız."""
    hata = []
    nms = v.get('numaralamalar')
    if nms is None:
        return hata
    etkin = v.get('etkin_numaralama')
    if etkin not in nms:
        hata.append('etkin_numaralama %r numaralamalar içinde yok' % (etkin,))
    sat = [k['id'] for k in v.get('koltuklar', []) if k.get('satilabilir')]
    kapali = set(k['id'] for k in v.get('koltuklar', []) if not k.get('satilabilir'))
    rehber = (v.get('rehber') or {}).get('id')
    if rehber:
        kapali.add(rehber)
    for ad, nm in nms.items():
        for kid in sat:
            if kid not in nm:
                hata.append('%s: %s numarasız' % (ad, kid))
        for kid, no in nm.items():
            if kid in kapali:
                hata.append('%s: satılamaz/rehber %s numaralanamaz' % (ad, kid))
            elif kid not in sat:
                hata.append('%s: bilinmeyen koltuk kimliği %s' % (ad, kid))
            if not isinstance(no, int) or isinstance(no, bool) or no < 1:
                hata.append('%s: %s numarası tam sayı olmalı' % (ad, kid))
        degerler = list(nm.values())
        if len(set(degerler)) != len(degerler):
            hata.append('%s: numara tekrarı' % ad)
        if len(nm) != len(sat):
            hata.append('%s: %d numara, %d satılabilir koltuk' % (ad, len(nm), len(sat)))
    # bu_aracta_yok: numaralama başına liste ({ad: [...]}). Her numaralamada numaralar + atlanan numaralar = 1..en büyük,
    # kesişme yok (eskiden tek liste ve sabit 1..41 kuralıydı: numaralama değişince doğrulayıcı hata veriyordu).
    yok_tum = v.get('bu_aracta_yok')
    if yok_tum is not None and not isinstance(yok_tum, dict):
        hata.append('bu_aracta_yok numaralama adıyla anahtarlı olmalı ({ad: [numaralar]})')
        yok_tum = None
    yer_tum = v.get('bu_aracta_yok_yer') or {}
    if yok_tum is not None:
        for ad in yok_tum:
            if ad not in nms:
                hata.append('bu_aracta_yok: bilinmeyen numaralama %s' % ad)
        for ad, nm in nms.items():
            yok = yok_tum.get(ad)
            if yok is None:
                hata.append('bu_aracta_yok: %s için liste yok (boşsa [] yaz)' % ad)
                continue
            nolar = set(n for n in nm.values() if isinstance(n, int))
            if set(yok) & nolar:
                hata.append('%s: bu_aracta_yok numaralarla kesişiyor: %s' % (ad, sorted(set(yok) & nolar)))
            if len(set(yok)) != len(yok):
                hata.append('%s: bu_aracta_yok içinde tekrar var' % ad)
            tum = nolar | set(yok)
            if tum and tum != set(range(1, max(tum) + 1)):
                hata.append('%s: numaralar + bu_aracta_yok, 1..%d kesintisiz değil (eksik: %s)'
                            % (ad, max(tum), sorted(set(range(1, max(tum) + 1)) - tum)))
            yer = yer_tum.get(ad) or {}
            for n in yok:
                if str(n) not in yer:
                    hata.append('%s: bu_aracta_yok_yer içinde %s için yer yok' % (ad, n))
    # tercih_id / tur_id: koltuk kimliğiyle yazılır, numaraya derleyici çevirir
    satset = set(sat)
    for alan in ('tercih_id', 'tur_id'):
        liste = v.get(alan)
        if liste is None:
            continue
        duz = [x for g in liste for x in (g if isinstance(g, list) else [g])]
        for kid in duz:
            if kid not in satset:
                hata.append('%s: %r satılabilir koltuk kimliği değil' % (alan, kid))
    return hata


def kimlikten_numara(v, nm):
    """tercih_id / tur_id (koltuk kimliği) -> tercih / tur (etkin numara). Kaynakta varsa numara listesi ezilir."""
    if v.get('tercih_id') is not None:
        v['tercih'] = [nm[k] for k in v['tercih_id']]
    if v.get('tur_id') is not None:
        v['tur'] = [[nm[k] for k in g] for g in v['tur_id']]


def numaralama_isle(v):
    """Etkin numaralamayı koltukların no alanına yazar (bellekte; JSON kaynağı değişmez). Hata listesi döner."""
    hata = numaralama_hatalari(v)
    if hata or v.get('numaralamalar') is None:
        return hata
    nm = v['numaralamalar'][v['etkin_numaralama']]
    for k in v['koltuklar']:
        if k.get('satilabilir'):
            k['no'] = nm[k['id']]
        else:
            k['no'] = None
    if v.get('rehber'):
        v['rehber']['no'] = None
    kimlikten_numara(v, nm)
    return hata


def oku():
    veriler = {}
    for yol in sorted(KLASOR.glob('duzen-*.json')):
        v = json.loads(yol.read_text(encoding='utf-8'))
        kim = v.get('kimlik')
        if yol.stem != 'duzen-' + str(kim):
            raise SystemExit('%s: kimlik alanı dosya adıyla uyuşmuyor (%r)' % (yol.name, kim))
        hata = numaralama_isle(v)
        if hata:
            raise SystemExit('%s: %s' % (yol.name, '; '.join(hata)))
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
    dolap = v.get('ikram_dolabi')
    if dolap is not None:
        if dolap.get('satilabilir') is not False or dolap.get('tiklanabilir') is not False:
            hata.append('ikram_dolabi satilabilir/tiklanabilir false olmalı')
        for e in ('x0', 'x1', 'y0', 'y1', 'z0', 'z1'):
            if not isinstance((dolap.get('sinir_blender_m') or {}).get(e), (int, float)):
                hata.append('ikram_dolabi.sinir_blender_m.%s sayı olmalı' % e)
    if kim == VARSAYILAN:
        if any(k.get('no') is None for k in v['koltuklar']):
            hata.append('varsayılan düzende numarasız koltuk olamaz')
    return hata


def uret(veriler):
    govde = json.dumps(veriler, ensure_ascii=False, separators=(',', ':'), sort_keys=False)
    return ('/* OTOMATİK ÜRETİLDİ: araclar/duzen_derle.py. Elle değiştirme; kaynak v6/bilet/duzen/duzen-*.json. */\n'
            'window.OzkDuzenler = ' + govde + ';\n')


def yedek_json(veriler):
    return json.dumps(veriler[VARSAYILAN], ensure_ascii=False, separators=(',', ':'), sort_keys=False)


def ortak_yeni(veriler):
    """ortak.js metni, yedek bloğu güncel eski düzenle. İşaret yoksa hata."""
    metin = ORTAK.read_bytes().decode('utf-8')   # satır sonları aynen korunur
    if not YEDEK_RE.search(metin):
        raise SystemExit('ortak.js içinde /*YEDEK_BASLA*/ ... /*YEDEK_BITIS*/ işaretleri yok')
    jt = yedek_json(veriler)
    return metin, YEDEK_RE.sub(lambda m: m.group(1) + jt + m.group(3), metin, count=1)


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
        eski_o, yeni_o = ortak_yeni(veriler)
        if eski_o != yeni_o:
            print('ortak.js eski düzen yedeği güncel değil: python araclar/duzen_derle.py çalıştır')
            raise SystemExit(1)
        for kim, v in veriler.items():
            sat = [k for k in v['koltuklar'] if k['satilabilir']]
            bos = sum(1 for k in sat if k.get('no') is None)
            print('%s: %d satılabilir koltuk, %d numarasız' % (kim, len(sat), bos))
        print('tamam: şema geçerli, duzenler.js ve ortak.js yedeği güncel')
        return
    CIKTI.write_text(metin, encoding='utf-8', newline='\n')
    eski_o, yeni_o = ortak_yeni(veriler)
    if eski_o != yeni_o:
        ORTAK.write_bytes(yeni_o.encode('utf-8'))
        print('yedek güncellendi: ortak.js')
    print('yazıldı: %s (%d bayt)' % (CIKTI.relative_to(KOK), len(metin.encode('utf-8'))))


if __name__ == '__main__':
    main()
