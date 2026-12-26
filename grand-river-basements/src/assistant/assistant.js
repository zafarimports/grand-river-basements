/*!
 * Website Assistant: the chat in the bottom-right corner (no libraries).
 * Patterns from canclinics.ca's assistant: a small button with a "How can I help?" label that types
 * once per visit; tap-able next questions after every answer (typing still works); a "talk to a person"
 * form inside the chat; the conversation survives page changes in this tab; full screen on phones.
 * Settings come from window.WebsiteAssistant (written by build.js from business.js).
 */
(function () {
  'use strict'
  var C = window.WebsiteAssistant
  if (!C || !C.api || window.__websiteAssistant) return
  window.__websiteAssistant = true

  var STORE = 'wa_chat_v1'
  var TYPED = 'wa_label_typed'
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var isPhone = function () { return window.matchMedia && window.matchMedia('(max-width: 639px)').matches }

  function el(tag, attrs, children) {
    var n = document.createElement(tag)
    if (attrs) for (var k in attrs) {
      if (k === 'text') n.textContent = attrs[k]
      else if (k === 'class') n.className = attrs[k]
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), attrs[k])
      else n.setAttribute(k, attrs[k])
    }
    ;(children || []).forEach(function (c) { if (c) n.appendChild(c) })
    return n
  }
  function icon(path, size) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size || 22); s.setAttribute('height', size || 22)
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2')
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true')
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); s.appendChild(p)
    return s
  }
  var CHAT_ICON = 'M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 20l1.1-4.6A8.4 8.4 0 1 1 21 11.5z'
  var CLOSE_ICON = 'M18 6 6 18M6 6l12 12'
  var SEND_ICON = 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z'
  /** No connection, or a reply that is not ours: show words a visitor can use, not a browser error. */
  function unreachable() { throw new Error('That didn’t go through. Please try again, or call ' + C.phone + '.') }
  /** Google Analytics: counts only, never what a visitor typed. */
  function event(name, params) { params.page = location.pathname; if (typeof window.gtag === 'function') window.gtag('event', name, params) }
  function store(kind, key, value) {
    try {
      var s = kind === 'local' ? window.localStorage : window.sessionStorage
      if (value === undefined) { var raw = s.getItem(key); return raw ? JSON.parse(raw) : null }
      s.setItem(key, JSON.stringify(value))
    } catch (e) { /* private mode: the chat still works */ }
    return null
  }

  // ── shell ──────────────────────────────────────────────────────────────────
  var root = el('div', { class: 'wa-root' })
  var colors = C.colors || {}
  root.style.setProperty('--wa-brand', colors.brand || '#2E2A4F')
  root.style.setProperty('--wa-accent', colors.accent || '#FF8A65')
  root.style.setProperty('--wa-soft', colors.soft || '#FFF8EE')
  if (C.font) root.style.setProperty('--wa-font', C.font)

  var label = el('button', { type: 'button', class: 'wa-label', 'aria-label': (C.labelPhrases || ['How can I help?']).slice(-1)[0] + ' Open the chat' })
  var labelText = el('span', { 'aria-hidden': 'true' })
  var caret = el('span', { class: 'wa-caret', 'aria-hidden': 'true' })
  label.appendChild(labelText); label.appendChild(caret)
  label.hidden = true

  var launcher = el('button', { type: 'button', class: 'wa-launcher', 'aria-label': 'Open the chat: ' + (C.name || 'Assistant'), 'aria-expanded': 'false' }, [icon(CHAT_ICON, 26), el('span', { class: 'wa-dot', 'aria-hidden': 'true' })])
  var dock = el('div', { class: 'wa-dock' }, [label, launcher])

  var list = el('div', { class: 'wa-list', 'aria-live': 'polite' })
  var input = el('input', { class: 'wa-input', type: 'text', maxlength: '500', placeholder: 'Type your question…', 'aria-label': 'Type your question' })
  var sendBtn = el('button', { type: 'submit', class: 'wa-send', 'aria-label': 'Send' }, [icon(SEND_ICON, 18)])
  var form = el('form', { class: 'wa-compose' }, [input, sendBtn])
  var closeBtn = el('button', { type: 'button', class: 'wa-close', 'aria-label': 'Close the chat' }, [icon(CLOSE_ICON, 20)])
  var header = el('div', { class: 'wa-header' }, [
    el('span', { class: 'wa-avatar', text: (C.business || 'A').charAt(0), 'aria-hidden': 'true' }),
    el('div', { class: 'wa-title' }, [el('p', { class: 'wa-name', text: C.name || 'Assistant' }), el('p', { class: 'wa-sub', text: 'Answers in seconds' })]),
    closeBtn,
  ])
  var panel = el('div', { class: 'wa-panel', role: 'dialog', 'aria-label': C.name || 'Assistant', hidden: 'hidden' }, [
    header, list, form, el('p', { class: 'wa-privacy', text: C.privacy || '' }),
  ])
  root.appendChild(dock); root.appendChild(panel)
  document.body.appendChild(root)

  // ── conversation ───────────────────────────────────────────────────────────
  var saved = store('session', STORE) || {}
  var messages = Array.isArray(saved.messages) ? saved.messages.slice(-30) : []
  var busy = false

  function save() { store('session', STORE, { messages: messages.slice(-30), open: !panel.hidden }) }
  function history() { return messages.filter(function (m) { return m.role }).slice(-8).map(function (m) { return { role: m.role, content: m.text } }) }

  function render() {
    list.textContent = ''
    if (!messages.length) messages.push({ role: 'assistant', text: C.greeting, chips: C.chips })
    messages.forEach(function (m, i) {
      var last = i === messages.length - 1
      var row = el('div', { class: 'wa-row wa-' + (m.role === 'user' ? 'me' : 'bot') })
      row.appendChild(el('div', { class: 'wa-bubble' + (m.route === 'emergency' ? ' wa-alert' : ''), text: m.text }))
      if (m.role !== 'user') {
        if (m.links && m.links.length) {
          var links = el('div', { class: 'wa-links' })
          m.links.forEach(function (l) {
            var external = /^https:\/\//.test(l.url) && l.url.indexOf(location.origin) !== 0
            links.appendChild(el('a', { class: 'wa-link', href: l.url, text: l.label + ' →', target: external ? '_blank' : '_self', rel: 'noopener' }))
          })
          row.appendChild(links)
        }
        if (m.form === 'contact') row.appendChild(contactForm(m))
        if (last && m.chips && m.chips.length && !busy) {
          var chips = el('div', { class: 'wa-chips' })
          m.chips.forEach(function (c) { chips.appendChild(el('button', { type: 'button', class: 'wa-chip', text: c, onclick: function () { send(c) } })) })
          row.appendChild(chips)
        }
      }
      list.appendChild(row)
    })
    if (busy) list.appendChild(el('div', { class: 'wa-row wa-bot' }, [el('div', { class: 'wa-bubble wa-typing', 'aria-label': 'The assistant is typing' }, [el('span'), el('span'), el('span')])]))
    var newest = list.lastElementChild
    if (newest && newest.offsetHeight > list.clientHeight * 0.6 && !busy) list.scrollTop = newest.offsetTop - 8
    else list.scrollTop = list.scrollHeight
  }

  function send(text) {
    var content = String(text || '').trim()
    if (!content || busy) return
    var hist = history()
    messages.push({ role: 'user', text: content })
    input.value = ''
    busy = true
    render()
    fetch(C.api + 'chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ message: content, history: hist }),
    })
      .catch(unreachable).then(function (r) { return r.json().catch(unreachable).then(function (d) { if (!r.ok) throw new Error(d.error || 'error'); return d }) })
      .then(function (d) { messages.push({ role: 'assistant', text: d.answer, chips: d.chips || [], links: d.links || [], form: d.form, route: d.route }) })
      .catch(function (e) {
        messages.push({ role: 'assistant', text: e && e.message && e.message !== 'error' ? e.message : 'Sorry, something went wrong. Leave your details and we’ll get back to you.', form: 'contact' })
      })
      .then(function () { busy = false; save(); render() })
  }

  function contactForm(m) {
    if (m.sent) return el('p', { class: 'wa-sent', role: 'status', text: 'Thanks! We’ll get back to you soon.' })
    var name = el('input', { class: 'wa-field', name: 'name', maxlength: '80', placeholder: 'Your name', 'aria-label': 'Your name', autocomplete: 'name' })
    var email = el('input', { class: 'wa-field', name: 'email', type: 'email', maxlength: '120', placeholder: 'Email', 'aria-label': 'Email', autocomplete: 'email' })
    var phone = el('input', { class: 'wa-field', name: 'phone', type: 'tel', maxlength: '30', placeholder: 'Phone (optional)', 'aria-label': 'Phone (optional)', autocomplete: 'tel' })
    var note = el('textarea', { class: 'wa-field', name: 'message', rows: '2', maxlength: '1000', placeholder: 'What can we help with? (optional)', 'aria-label': 'Message (optional)' })
    var trap = el('input', { class: 'wa-trap', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' })
    var err = el('p', { class: 'wa-error', role: 'alert' })
    var button = el('button', { type: 'submit', class: 'wa-submit', text: 'Send to the team' })
    var f = el('form', { class: 'wa-form', 'data-testid': 'wa-contact' }, [name, email, phone, note, trap, err, button])
    f.addEventListener('submit', function (e) {
      e.preventDefault()
      if (!name.value.trim() || (!email.value.trim() && phone.value.replace(/\D/g, '').length < 10)) { err.textContent = 'Please add your name and an email or phone number.'; return }
      button.disabled = true; err.textContent = ''
      fetch(C.api + 'request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ name: name.value, email: email.value, phone: phone.value, message: note.value, website: trap.value, chat: history() }),
      })
        .catch(unreachable).then(function (r) { return r.json().catch(unreachable).then(function (d) { if (!r.ok) throw new Error(d.error || 'Please try again.'); return d }) })
        .then(function () { m.sent = true; event('generate_lead', { service: 'Website chat' }); save(); render() })
        .catch(function (e2) { err.textContent = e2.message; button.disabled = false })
    })
    return f
  }

  // ── open / close ───────────────────────────────────────────────────────────
  function open() {
    panel.hidden = false; dock.hidden = true; root.classList.add('wa-open'); launcher.setAttribute('aria-expanded', 'true')
    render(); save(); setTimeout(function () { input.focus() }, 50)
  }
  function close() { panel.hidden = true; root.classList.remove('wa-open'); dock.hidden = false; launcher.setAttribute('aria-expanded', 'false'); save(); launcher.focus() }
  function openByVisitor() { event('chat_open', {}); open() }
  launcher.addEventListener('click', openByVisitor)
  label.addEventListener('click', openByVisitor)
  closeBtn.addEventListener('click', close)
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close() })
  form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value) })

  // ── the label beside the button: types once per visit, then stays still ────
  ;(function typeLabel() {
    var phrases = (C.labelPhrases && C.labelPhrases.length ? C.labelPhrases : ['How can I help?']).slice(0, 5)
    var final = phrases[phrases.length - 1]
    var still = reduceMotion || store('session', TYPED)
    store('session', TYPED, true)
    var hideOnPhone = function () { if (isPhone()) setTimeout(function () { label.hidden = true }, 6000) }
    if (still) {
      setTimeout(function () { labelText.textContent = final; caret.hidden = true; label.hidden = false; hideOnPhone() }, 600)
      return
    }
    var i = 0
    function typePhrase() {
      var p = phrases[i], n = 0
      label.hidden = false
      ;(function step() {
        labelText.textContent = p.slice(0, ++n)
        if (n < p.length) return setTimeout(step, 45)
        if (i === phrases.length - 1) { caret.hidden = true; return hideOnPhone() }
        setTimeout(function erase() {
          labelText.textContent = p.slice(0, --n)
          if (n > 0) return setTimeout(erase, 20)
          i++; setTimeout(typePhrase, 250)
        }, 1400)
      })()
    }
    setTimeout(typePhrase, 1200)
  })()

  // ── stay above a bar fixed to the bottom of the page (e.g. a sticky "Enroll" button) ──
  function bottomBarHeight() {
    if (!document.elementsFromPoint) return 0
    var h = window.innerHeight, lift = 0
    ;[Math.round(window.innerWidth / 2), window.innerWidth - 40].forEach(function (x) {
      var stack = document.elementsFromPoint(x, h - 3)
      for (var i = 0; i < stack.length; i++) {
        if (root.contains(stack[i])) continue
        for (var p = stack[i]; p && p.nodeType === 1 && p !== document.body && p !== document.documentElement; p = p.parentElement) {
          var pos = window.getComputedStyle(p).position
          if (pos === 'fixed' || pos === 'sticky') {
            var r = p.getBoundingClientRect()
            if (r.bottom >= h - 2 && r.top > h * 0.6) lift = Math.max(lift, Math.ceil(h - r.top))
            break
          }
        }
        break // only the top element under the point matters
      }
    })
    return lift
  }
  var liftTimer = null
  function placeDock() {
    liftTimer = null
    try { root.style.setProperty('--wa-lift', bottomBarHeight() + 'px') } catch (e) { /* keep the default spot */ }
  }
  function schedulePlace() { if (!liftTimer) liftTimer = setTimeout(placeDock, 200) }
  window.addEventListener('resize', schedulePlace)
  window.addEventListener('scroll', schedulePlace, { passive: true })
  window.addEventListener('load', schedulePlace)
  setTimeout(placeDock, 300)

  if (messages.length && saved.open) open()
})()
