# ▦ QR Studio

A modern, privacy-friendly **QR code generator** that runs entirely in your browser.
Create QR codes for **websites, text, Wi-Fi networks and contact cards**, customize them, and download as **PNG**.

## ✨ Features

- 🌐 **Website** – auto-adds `https://` when missing
- 📝 **Text** – any text, including emojis and non-Latin scripts (UTF-8)
- 📶 **Wi-Fi** – WPA/WEP/open networks, hidden SSID support; scan to join
- 👤 **Contact** – vCard 3.0 (name, phone, email, company, title, website, address)
- 🎨 Custom colors, size (256–1024 px), error correction level and margin
- ⚡ Live preview, one-click **PNG download**
- 🔒 100% client-side – your data never leaves your device
- 📱 Responsive, dark glassmorphism UI
- 🚫 No build step, no backend

## 🚀 Run locally

**Option 1 – just open it**

Double-click `index.html`.

**Option 2 – local server**

```bash
# Python
python -m http.server 8000

# or Node.js
npx serve .
```

Then visit <http://localhost:8000>.

> An internet connection is needed on first load for the QR library (CDN).
> To work fully offline, download
> [`qrcode.min.js`](https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js)
> into `js/` and change the `<script>` tag in `index.html` to `js/qrcode.min.js`.

## 🌍 Deploy to GitHub Pages

1. Push the repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`.
4. Your app will be live at `https://<your-username>.github.io/qr-studio/`.

## 🗂 Project structure

```
qr-studio/
├── index.html
├── css/style.css
├── js/app.js
├── README.md
├── LICENSE
└── .gitignore
```

## 🛠 Tech

HTML5 · CSS3 · Vanilla JavaScript · [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) · Canvas API

## 🤝 Contributing

Pull requests are welcome! Ideas: SVG export, logo in the center, rounded modules, QR history.

## 📄 License

[MIT](LICENSE) © 2026 Your Name
