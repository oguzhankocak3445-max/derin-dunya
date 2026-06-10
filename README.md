# Derin Dunya

Bu prototip iki farkli bilgisayardan ayni oyuna girmek icin public bir web adresinde calistirilabilir.

## Ayni Wi-Fi olmadan oynama

Iki oyuncu farkli internetlerdeyse `localhost` veya yerel IP ise yaramaz. Oyunun bir hosting servisinde calismasi gerekir. En kolay yol Render, Railway, Fly.io veya benzeri bir Node.js hosting kullanmaktir.

### Render ile yayinlama

1. Bu klasoru GitHub'a yukle:
   `outputs/`

2. Render'da yeni bir `Web Service` olustur.

3. GitHub reposunu sec.

4. Ayarlar:
   - Runtime: `Node`
   - Build Command: bos birakilabilir veya `npm install`
   - Start Command: `npm start`

5. Deploy bitince Render sana bir link verir:
   `https://...onrender.com`

6. Iki oyuncu da ayni linke girer.

7. Bir oyuncu dunya yaratir ve oda kodunu digerine verir.

8. Diger oyuncu `Arkadas oda kodu` alanina kodu yazip `Katil`, sonra `Dunyaya Gir` der.

## Yerelde oynama

Ayni Wi-Fi icin:

```powershell
cd C:\Users\oguzh\Documents\Codex\2026-06-10\yeni-baslangic\outputs
C:\Users\oguzh\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe server.js
```

Sen:

```text
http://localhost:4173
```

Arkadas:

```text
http://SENIN-IP-ADRESIN:4173
```

## Not

Oda ve oyuncular su an server belleğinde tutulur. Hosting uykuya gecerse veya yeniden baslarsa odalar silinir. Kalici dunya kaydi icin sonraki adimda dosya ya da veritabani eklenmelidir.
