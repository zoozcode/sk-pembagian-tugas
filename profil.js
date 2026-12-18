/* Foto profil anggota: unggah, pratinjau, simpan, hapus, dan tampil di navbar.
   Foto dipotong persegi dan dikecilkan ke 320x320 px.
   Penyimpanan memakai localStorage per nama (objek `store` di bawah).
   Untuk sinkron antar perangkat, ganti isi `store` agar memanggil storage.js. */
(function () {
  "use strict";
  var $ = function (id) {
    return document.getElementById(id);
  };
  var b = document.body,
    who = $("who"),
    hdr = document.querySelector(".top");
  if (!who || !hdr || !$("mprofil")) return;

  var KEY = "jt_foto_";
  var store = {
    get: function (n) {
      try {
        return localStorage.getItem(KEY + n) || "";
      } catch (e) {
        return "";
      }
    },
    set: function (n, v) {
      try {
        localStorage.setItem(KEY + n, v);
        return true;
      } catch (e) {
        return false;
      }
    },
    del: function (n) {
      try {
        localStorage.removeItem(KEY + n);
      } catch (e) {}
    },
  };

  // Avatar di navbar, tepat sebelum nama
  var ava = document.createElement("span");
  ava.className = "top-ava";
  ava.id = "topAva";
  ava.hidden = true;
  ava.setAttribute("aria-hidden", "true");
  ava.innerHTML = '<img alt="" hidden><span></span>';
  hdr.insertBefore(ava, who);
  var avaImg = ava.firstChild,
    avaIni = ava.lastChild;

  // Foto juga tampil di kartu pengguna pada sidebar admin
  var sideUser = document.querySelector(".side-user i"),
    sideImg = null,
    sub = document.querySelector(".mp-id p");
  if (sideUser) {
    sideImg = document.createElement("img");
    sideImg.alt = "";
    sideImg.hidden = true;
    sideUser.appendChild(sideImg);
  }

  var drop = $("mpDrop"),
    file = $("mpFile"),
    save = $("mpSave"),
    del = $("mpDel"),
    st = $("mpSt");
  var pending = "",
    lastName = "";

  function name() {
    return (who.textContent || "").replace(/\s+/g, " ").trim();
  }
  function initials(n) {
    return n
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(function (w) {
        return w.charAt(0);
      })
      .join("")
      .toUpperCase();
  }
  function paint(img, ini, src, n) {
    if (src) {
      img.src = src;
      img.hidden = false;
      ini.textContent = "";
    } else {
      img.removeAttribute("src");
      img.hidden = true;
      ini.textContent = initials(n);
    }
  }
  function say(icon, msg) {
    if (window.Swal) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: icon,
        title: msg,
        showConfirmButton: false,
        timer: 2400,
        timerProgressBar: true,
      });
    } else {
      alert(msg);
    }
  }

  function render() {
    var adm = b.classList.contains("is-admin"),
      m = adm || b.classList.contains("is-member"),
      n = name();
    if (n !== lastName) {
      pending = "";
      lastName = n;
    }
    var saved = n ? store.get(n) : "";
    ava.hidden = !(m && n);
    paint(avaImg, avaIni, saved, n);
    paint($("mpAvaImg"), $("mpAvaIni"), saved, n);
    paint($("mpPrev"), $("mpPrevIni"), pending || saved, n);
    if (sideImg) {
      if (saved) sideImg.src = saved;
      else sideImg.removeAttribute("src");
      sideImg.hidden = !saved;
      sideUser.classList.toggle("has-ph", !!saved);
    }
    if (sub)
      sub.textContent =
        (adm ? "Administrator" : "Tenaga Kependidikan") +
        " · SMK Negeri 1 Jepara";
    $("mpNama").textContent = n || "Profil Saya";
    $("mpNamaIn").value = n;
    save.disabled = !pending;
    del.hidden = !saved;
    st.className = "mp-st" + (pending ? " pend" : "");
    st.textContent = pending
      ? "Pratinjau belum disimpan. Tekan Simpan foto."
      : saved
        ? "Foto profil aktif dan tampil di samping nama Anda."
        : "Belum ada foto profil.";
  }

  function handle(f) {
    if (!f) return;
    if (!/^image\//.test(f.type)) {
      say("warning", "Pilih file gambar (JPG atau PNG).");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      say("warning", "Ukuran foto maksimal 8 MB.");
      return;
    }
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(im.naturalWidth, im.naturalHeight),
          sx = (im.naturalWidth - s) / 2,
          sy = (im.naturalHeight - s) / 2;
        var c = document.createElement("canvas");
        c.width = c.height = 320;
        c.getContext("2d").drawImage(im, sx, sy, s, s, 0, 0, 320, 320);
        pending = c.toDataURL("image/jpeg", 0.85);
        render();
      };
      im.onerror = function () {
        say("error", "Foto tidak bisa dibaca.");
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  }

  drop.addEventListener("click", function () {
    file.click();
  });
  drop.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      file.click();
    }
  });
  ["dragenter", "dragover"].forEach(function (t) {
    drop.addEventListener(t, function (e) {
      e.preventDefault();
      drop.classList.add("over");
    });
  });
  ["dragleave", "drop"].forEach(function (t) {
    drop.addEventListener(t, function (e) {
      e.preventDefault();
      drop.classList.remove("over");
    });
  });
  drop.addEventListener("drop", function (e) {
    handle(e.dataTransfer && e.dataTransfer.files[0]);
  });
  file.addEventListener("change", function () {
    handle(file.files[0]);
    file.value = "";
  });
  $("mpEdit").addEventListener("click", function () {
    file.click();
  });

  save.addEventListener("click", function () {
    var n = name();
    if (!n || !pending) return;
    if (store.set(n, pending)) {
      pending = "";
      render();
      say("success", "Foto profil disimpan.");
    } else {
      say("error", "Foto gagal disimpan. Coba foto yang lebih kecil.");
    }
  });

  del.addEventListener("click", function () {
    var n = name();
    function go() {
      store.del(n);
      pending = "";
      render();
      say("success", "Foto profil dihapus.");
    }
    if (window.Swal) {
      Swal.fire({
        title: "Hapus foto profil?",
        text: "Foto di samping nama Anda akan hilang.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Ya, hapus",
        cancelButtonText: "Batal",
        confirmButtonColor: "#b3372e",
        reverseButtons: true,
        focusCancel: true,
      }).then(function (r) {
        if (r.isConfirmed) go();
      });
    } else if (confirm("Hapus foto profil?")) {
      go();
    }
  });

  // Ikuti login, logout, dan pergantian akun
  var mo = new MutationObserver(render);
  mo.observe(b, { attributes: true, attributeFilter: ["class"] });
  mo.observe(who, { childList: true, characterData: true, subtree: true });
  render();
})();