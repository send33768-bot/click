(() => {
  "use strict";

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);
  const val = (id) => $(id).value.trim();

  const canvas = $("qr-canvas");
  const ctx = canvas.getContext("2d");
  const wrap = $("canvas-wrap");
  const statusEl = $("status");
  const downloadBtn = $("btn-download");

  let currentType = "url";
  let hasQR = false;

  // Enable UTF-8 so emojis / non-Latin text work in QR codes
  if (window.qrcode && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  }

  // ---------- Payload builders ----------
  const escapeWifi = (s) => s.replace(/([\\;,:"])/g, "\\$1");
  const escapeVCard = (s) =>
    s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

  const builders = {
    url() {
      let v = val("url-value");
      if (!v) return "";
      if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v;
      return v;
    },

    text() {
      return $("text-value").value.trim();
    },

    wifi() {
      const ssid = val("wifi-ssid");
      if (!ssid) return "";
      const enc = $("wifi-enc").value;
      const pass = $("wifi-pass").value;
      const hidden = $("wifi-hidden").checked;
      let out = `WIFI:T:${enc};S:${escapeWifi(ssid)};`;
      if (enc !== "nopass" && pass) out += `P:${escapeWifi(pass)};`;
      if (hidden) out += "H:true;";
      return out + ";";
    },

    contact() {
      const first = val("c-first");
      const last = val("c-last");
      const phone = val("c-phone");
      const email = val("c-email");
      const org = val("c-org");
      const title = val("c-title");
      const url = val("c-url");
      const addr = val("c-address");
      if (!first && !last && !phone && !email && !org) return "";

      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
        `FN:${escapeVCard((first + " " + last).trim() || org)}`,
      ];
      if (org) lines.push(`ORG:${escapeVCard(org)}`);
      if (title) lines.push(`TITLE:${escapeVCard(title)}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (url) lines.push(`URL:${url}`);
      if (addr) lines.push(`ADR;TYPE=HOME:;;${escapeVCard(addr)};;;;`);
      lines.push("END:VCARD");
      return lines.join("\n");
    },
  };

  // ---------- Rendering ----------
  function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("error", isError);
  }

  function clearPreview() {
    hasQR = false;
    wrap.classList.remove("ready");
    downloadBtn.disabled = true;
  }

  function render() {
    const data = builders[currentType]();
    if (!data) {
      clearPreview();
      setStatus("");
      return;
    }

    const size = parseInt($("opt-size").value, 10);
    const margin = parseInt($("opt-margin").value, 10);
    const ecc = $("opt-ecc").value;
    const fg = $("opt-fg").value;
    const bg = $("opt-bg").value;

    let qr;
    try {
      qr = qrcode(0, ecc); // 0 = auto-detect version
      qr.addData(data, "Byte");
      qr.make();
    } catch (err) {
      clearPreview();
      setStatus("Content is too long for a QR code. Try shortening it or lowering error correction.", true);
      return;
    }

    const count = qr.getModuleCount();
    const total = count + margin * 2;
    const cell = Math.max(1, Math.floor(size / total));
    const px = cell * total;

    canvas.width = px;
    canvas.height = px;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
        }
      }
    }

    // Display size on screen (CSS), actual size is the PNG resolution
    canvas.style.width = Math.min(px, 300) + "px";

    hasQR = true;
    wrap.classList.add("ready");
    downloadBtn.disabled = false;
    setStatus(`Ready · ${px}×${px}px · ${count}×${count} modules`);
  }

  let timer;
  const scheduleRender = () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  };

  // ---------- Download ----------
  function download() {
    if (!hasQR) return;
    canvas.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `qr-${currentType}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  }

  // ---------- Events ----------
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      currentType = tab.dataset.type;
      document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".panel").forEach((p) =>
        p.classList.toggle("active", p.id === `panel-${currentType}`)
      );
      render();
    });
  });

  document.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("input", scheduleRender);
    el.addEventListener("change", scheduleRender);
  });

  $("opt-margin").addEventListener("input", (e) => {
    $("margin-label").textContent = e.target.value;
  });

  $("wifi-enc").addEventListener("change", () => {
    $("wifi-pass").disabled = $("wifi-enc").value === "nopass";
  });

  downloadBtn.addEventListener("click", download);

  $("btn-clear").addEventListener("click", () => {
    document.querySelectorAll(".panel input[type=text], .panel input[type=tel], .panel input[type=email], .panel textarea")
      .forEach((el) => (el.value = ""));
    $("wifi-hidden").checked = false;
    render();
  });
})();
