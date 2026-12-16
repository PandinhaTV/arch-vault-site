// Easter egg: keep scrolling down after the end of a page and Cache shows up.
// Counts wheel, touch and keyboard pushes made while already at the bottom.
;(function () {
  if (window.__cacheEgg) return
  window.__cacheEgg = true

  var NEEDED = 1500 // about 10 wheel clicks of extra scrolling at the bottom
  var base = (document.currentScript && document.currentScript.src) || ""
  var imgSrc = base.replace(/cache-egg\.js(\?.*)?$/, "cache-egg.png")
  var pushed = 0
  var shown = false
  var lastTouchY = null
  var box = null

  function atBottom() {
    var doc = document.documentElement
    return window.innerHeight + window.scrollY >= doc.scrollHeight - 4
  }

  function build() {
    box = document.createElement("div")
    box.className = "cache-egg"
    box.setAttribute("role", "dialog")
    box.setAttribute("aria-label", "Cache")
    var img = document.createElement("img")
    img.src = imgSrc
    img.alt = "Cache"
    box.appendChild(img)
    box.addEventListener("click", hide)
    document.body.appendChild(box)
  }

  function show() {
    if (shown) return
    shown = true
    if (!box || !document.body.contains(box)) build()
    void box.offsetWidth // let the hidden state paint first, so it slides
    box.classList.add("cache-egg--on")
  }

  function hide() {
    shown = false
    pushed = 0
    if (box) box.classList.remove("cache-egg--on")
  }

  function add(amount) {
    if (amount <= 0) {
      pushed = 0
      if (shown) hide()
      return
    }
    if (!atBottom()) {
      pushed = 0
      return
    }
    pushed += amount
    if (pushed >= NEEDED) show()
  }

  window.addEventListener("wheel", function (e) {
    var dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * 800 : e.deltaY
    add(dy)
  }, { passive: true, capture: true })

  window.addEventListener("touchstart", function (e) {
    lastTouchY = e.touches[0].clientY
  }, { passive: true, capture: true })
  window.addEventListener("touchmove", function (e) {
    if (lastTouchY === null) return
    var y = e.touches[0].clientY
    add((lastTouchY - y) * 3)
    lastTouchY = y
  }, { passive: true, capture: true })
  window.addEventListener("touchend", function () {
    lastTouchY = null
  }, { passive: true, capture: true })

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") return hide()
    var t = e.target
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "End" || (e.key === " " && !e.shiftKey)) add(150)
    if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home") add(-1)
  })

  // Quartz changes page without reloading; start counting again on each page.
  document.addEventListener("nav", hide)
})()
