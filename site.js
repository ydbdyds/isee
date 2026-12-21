(() => {
  // 发布安装包后，把下载地址填在这里；留空时下载按钮跳到「价格」。
  const DOWNLOAD_URL = "https://github.com/ydbdyds/isee/releases/download/v0.3/iSee-0.3.dmg";
  if (DOWNLOAD_URL) document.querySelectorAll("[data-download]").forEach((a) => { a.href = DOWNLOAD_URL; });

  // Words the page shows in the demos, in the page's language. Translations into Chinese stay Chinese on both pages.
  const TEXT = {
    zh: {
      checking: "AI 在核对这个词…",
      fixed: "改成 Kafka · 纠错 0.72 秒",
      heardApple: "苹果语音识别：把 Kubernetes 听成了 Cuban Eats",
      heardNemotron: "Nemotron：认对了 Kubernetes",
      liveSub: "实时字幕 · 苹果语音识别",
      doneSub: "Qwen3-ASR 转写 · 已区分说话人",
      answers: [
        [["Samantha 负责更新运行手册。", [10]], ["Daniel 同意并明确要求 Samantha 负责此项工作。", [11]]],
        [["Kubernetes 升级因入口控制器仍使用旧 API 版本而受阻。", [5]], ["Rishi 预计需要两天来修复入口配置。", [7]]],
        [["存储告警由 Samantha 处理，她计划今天增加 50 吉字节的空间，并下周设置保留策略。", [15, 16]]],
        [],
      ],
      stop: "。",
      gap: "",
      askHint: "问会里说过的内容",
      finding: "正在找相关的原话…",
      answering: "正在回答…",
      answered: (secs) => `Qwen3.5-4B 在本机回答，用时 ${secs} 秒`,
      notFound: "逐字稿里没有找到相关的内容。",
      sources: (n) => `出处：${n} 句原话`,
      glossMode: "显示方式：原文 + 生词注释",
      importFile: "产品评审.mp4",
      importSteps: ["正在识别", "正在识别", "正在纠错和翻译", "正在区分说话人和写笔记", "已完成，用时 30 秒"],
      dictating: "按住 ⌃⌥V，正在听…",
      dictated: "松开，已输入",
    },
    en: {
      checking: "AI is checking this word…",
      fixed: "Changed to Kafka · corrected in 0.72 s",
      heardApple: "Apple Speech Recognition heard Kubernetes as Cuban Eats",
      heardNemotron: "Nemotron got Kubernetes right",
      liveSub: "Live Captions · Apple Speech Recognition",
      doneSub: "Transcribed by Qwen3-ASR · Speakers identified",
      answers: [
        [["Samantha is responsible for updating the runbook.", [10]], ["Daniel agreed and asked Samantha to own it.", [11]]],
        [["The Kubernetes upgrade is blocked because the ingress controller still uses the old API version.", [5]], ["Rishi expects to need two days to fix the ingress configuration.", [7]]],
        [["Samantha is handling the storage alert: she plans to add 50 gigabytes today and set up a retention policy next week.", [15, 16]]],
        [],
      ],
      stop: ".",
      gap: " ",
      askHint: "Ask about what was said",
      finding: "Finding what was said about it…",
      answering: "Answering…",
      answered: (secs) => `Answered on this Mac by Qwen3.5-4B in ${secs} s`,
      notFound: "Nothing about this was found in the transcript.",
      sources: (n) => (n === 1 ? "Source: 1 sentence" : `Sources: ${n} sentences`),
      glossMode: "Display: Original + Word Notes",
      importFile: "Product Review.mp4",
      importSteps: ["Transcribing", "Transcribing", "Correcting and translating", "Identifying speakers and writing notes", "Done in 30 s"],
      dictating: "Holding ⌃⌥V, listening…",
      dictated: "Released, typed",
    },
  };
  const T = TEXT[/^zh/i.test(document.documentElement.lang) ? "zh" : "en"];

  // The language switch: the reader's choice is remembered, so the Chinese page stops sending them on.
  document.querySelectorAll("[data-set-lang]").forEach((a) => a.addEventListener("click", () => {
    try { localStorage.setItem("isee-lang", a.dataset.setLang); } catch (e) {}
    a.href = a.getAttribute("href").split("#")[0] + location.hash;
  }));

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const $ = (id) => document.getElementById(id);

  // ---------- The test meeting every demo comes from: start, end, speaker, words ----------
  const LINES = [
    [0.0, 1.5, "d", "Good morning, everyone."], [1.6, 4.7, "d", "Let's start the weekly sync for the payments platform."],
    [5.6, 6.5, "s", "Thanks, Daniel."], [6.7, 12.3, "s", "The Kafka cluster migration finished on Tuesday, and consumer lag is back under two seconds."],
    [13.1, 13.6, "r", "Great."], [13.9, 20.7, "r", "On my side, the Kubernetes upgrade is blocked because the ingress controller still uses the old API version."],
    [21.5, 24.7, "r", "How long do you need to fix the ingress configuration?"], [25.5, 26.6, "r", "Probably two days."],
    [26.8, 29.5, "r", "I will pair with the platform team on Thursday."], [30.4, 31.8, "s", "I can help with testing."],
    [31.9, 34.9, "s", "We should also update the runbook before the next release."], [35.8, 37.4, "d", "Agreed, Samantha."],
    [37.6, 42.0, "d", "Please own the runbook update, and Rishi will finish the ingress fix by Friday."], [42.9, 43.6, "r", "Sounds good."],
    [43.9, 48.0, "r", "One more thing, the staging database is running out of disk space."], [48.9, 50.1, "s", "I saw that alert too."],
    [50.3, 54.6, "s", "Let's add 50 gigabytes today and set up a retention policy next week."], [55.5, 56.2, "d", "Perfect."],
    [56.3, 57.9, "d", "That's everything for today."], [58.3, 59.4, "d", "Thanks, everyone."],
  ];
  const NAMES = { d: "Daniel", s: "Samantha", r: "Rishi" };
  const ZH = {
    5: "在我这边，Kubernetes 升级被阻塞了，因为入口控制器仍在使用旧的 API 版本。",
    7: "大概需要两天。",
    10: "我们还需要在下次发布前更新运行手册。",
    11: "好的，萨曼莎。",
    15: "我也看到了那个警报。",
    16: "我们今天增加 50GB 存储空间，并下周配置保留策略。",
  };
  const stamp = (t) => `00:${String(Math.floor(t)).padStart(2, "0")}`;
  const drawTrack = (el) => {
    LINES.forEach(([t, e, v]) => {
      const seg = document.createElement("i");
      seg.style.cssText = `left:${(t / 60) * 100}%;width:${Math.max(0.6, ((e - t) / 60) * 100)}%;background:var(--v-${v});--d:${(0.25 + (t / 60) * 1.1).toFixed(2)}s`;
      el.prepend(seg);
    });
  };
  drawTrack($("qa-track"));
  drawTrack($("speaker-track"));

  // ---------- Notch captions ----------
  const stage = $("stage");
  const island = $("island");
  const tr = $("tr");
  const or = $("or");
  const callout = $("callout");
  const setTr = (html, kind) => { tr.innerHTML = html; tr.className = "tr" + (kind ? " " + kind : ""); };
  const setOr = (html) => { or.innerHTML = html; };
  const showCallout = (text, color) => {
    if (!text) { callout.classList.remove("show"); return; }
    $("callout-text").textContent = text;
    callout.style.setProperty("--c", color || "var(--good)");
    callout.classList.add("show");
  };
  let chapter = 0;

  // The opening replays a test run sentence by sentence, as the notch shows it.
  const SENTENCES = [
    { who: "d", text: "Let's start the weekly sync for the payments platform.", previews: { 5: "让我们开始每周同步吧", 8: "让我们开始每周的支付同步工作吧" }, final: "让我们开始支付平台的周同步会议。" },
    { who: "s", text: "The Kofka cluster migration finished on Tuesday, and consumer lag is back under 2 seconds.", previews: { 4: "Kofka群迁徙现象", 7: "Kofka集群迁移于周二结束", 12: "Kofka集群迁移于周二结束，消费者滞后现象又出现了" }, fix: ["Kofka", "Kafka"], final: "Kafka 集群迁移已于周二完成，消费者延迟已恢复至 2 秒以下。" },
    { who: "s", text: "We should also update the runbook before the next release.", previews: { 6: "我们也应更新 runbook", 9: "我们应在下一次之前更新 runbook。" }, final: "我们还应在下一次发布前更新 runbook。" },
    { who: "s", text: "Let's add 50 gigabytes today and set up a retention policy next week.", previews: { 5: "今天我们就添加50千兆字节吧", 10: "今天我们添加50吉字节的数据，并设置保留策略" }, final: "我们今天增加 50GB 存储空间，下周设置保留策略。" },
  ];
  const marked = (text, fix, fixed) => {
    if (!fix || !text.includes(fix[0])) return text;
    return text.replace(fix[0], fixed ? `<span class="w-good">${fix[1]}</span>` : `<span class="w-bad">${fix[0]}</span>`);
  };
  const opening = () => { stage.dataset.who = "s"; setTr(SENTENCES[1].final, ""); setOr(marked(SENTENCES[1].text, SENTENCES[1].fix, true)); };
  let replaying = false;
  const replay = async () => {
    if (replaying || still) return;
    replaying = true;
    const on = () => chapter === 0;
    await wait(2600);
    for (let round = 2; on(); round++) {
      const s = SENTENCES[round % SENTENCES.length];
      const words = s.text.split(" ");
      stage.dataset.who = s.who;
      setTr("", "");
      setOr("");
      island.classList.add("talking");
      for (let n = 1; n <= words.length && on(); n++) {
        while (document.hidden) await wait(300);
        if (!on()) break;
        setOr(words.slice(0, n).join(" ").replace(/[.,]$/, ""));
        const preview = s.previews[n];
        if (preview) setTimeout(() => { if (on()) setTr(preview, "preview"); }, 150);
        await wait(250 + Math.random() * 150);
      }
      island.classList.remove("talking");
      await wait(500);
      if (!on()) break;
      setOr(marked(s.text, s.fix, false));
      if (s.fix) { await wait(720); if (!on()) break; setOr(marked(s.text, s.fix, true)); }
      await wait(670);
      if (!on()) break;
      setTr(s.final, "final");
      await wait(2800);
    }
    replaying = false;
  };

  // Chapter 1: the misheard word is caught and fixed as you scroll.
  const KOFKA = SENTENCES[1].text;
  let fixPhase = -1;
  const correction = (p) => {
    const phase = p < 0.3 ? 0 : p < 0.56 ? 1 : 2;
    if (phase === fixPhase) return;
    fixPhase = phase;
    if (phase === 0) {
      setOr(KOFKA);
      setTr(SENTENCES[1].previews[12], "preview");
      showCallout("");
    } else if (phase === 1) {
      setOr(KOFKA.replace("Kofka", '<span class="w-bad pulse">Kofka</span>'));
      setTr(SENTENCES[1].previews[12], "preview");
      showCallout(T.checking, "var(--bad)");
    } else {
      setOr(marked(KOFKA, SENTENCES[1].fix, true));
      setTr(SENTENCES[1].final, "final");
      showCallout(T.fixed, "var(--good)");
    }
  };

  // Chapter 2: the same sentence through each engine.
  const ENGINES = {
    apple: {
      or: 'On my side, the <span class="w-bad">Cuban Eats</span> upgrade is blocked because the ingress controller still uses the old API version.',
      tr: '在我这边，<span class="w-bad">Cuban Eats</span> 升级受阻，因为入口控制器仍在使用旧版 API 版本。',
      call: [T.heardApple, "var(--bad)"],
    },
    nemotron: {
      or: 'Great on my side the <span class="w-good">Kubernetes</span> upgrade is blocked because the ingress controller still uses the old API version',
      tr: '好的，在我这边，<span class="w-good">Kubernetes</span> 升级被阻塞了，因为入口控制器仍在使用旧版 API 版本。',
      call: [T.heardNemotron, "var(--good)"],
    },
  };
  const engineSeg = $("engine-seg");
  const engineButtons = [...engineSeg.querySelectorAll("button")];
  let engineShown = "";
  let enginePicked = "";
  const showEngine = (name) => {
    if (name === engineShown) return;
    engineShown = name;
    const engine = ENGINES[name];
    engineButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.engine === name)));
    engineSeg.style.setProperty("--i", name === "apple" ? 0 : 1);
    setOr(engine.or);
    setTr(engine.tr, "final");
    showCallout(...engine.call);
    island.classList.add("talking");
    clearTimeout(island.quiet);
    island.quiet = setTimeout(() => island.classList.remove("talking"), 1200);
  };
  engineSeg.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-engine]");
    if (!button) return;
    enginePicked = button.dataset.engine;
    if (chapter === 2) showEngine(enginePicked);
    else $("recognize").scrollIntoView({ behavior: still ? "auto" : "smooth" });
  });

  // Chapter 3: each line of the live transcript is rewritten as you scroll.
  const tlTexts = [...document.querySelectorAll(".tl-text")];
  const winSub = $("win-sub");
  const rewrite = (p) => {
    const w = clamp((p - 0.12) / 0.62);
    tlTexts.forEach((el, i) => {
      const own = clamp(w * tlTexts.length - i);
      el.style.setProperty("--w", `${(own * 100).toFixed(2)}%`);
      el.style.setProperty("--scan", own > 0 && own < 1 ? 1 : 0);
    });
    const done = w >= 1;
    if (winSub.classList.contains("done") !== done) {
      winSub.textContent = done ? T.doneSub : T.liveSub;
      winSub.classList.toggle("done", done);
    }
  };

  // Chapter 4: ask the meeting.
  const ANSWERS = ["1.3", "1.4", "1.4", "1.8"].map((secs, n) => ({ secs, claims: T.answers[n] }));
  const chips = [...document.querySelectorAll(".ask-chips .chip")];
  const qaQ = $("qa-q");
  const qaA = $("qa-a");
  const qaTyped = $("qa-typed");
  const qaSrc = $("qa-src");
  const qaState = $("qa-state");
  const qaFoot = $("qa-foot");
  const playhead = $("playhead");
  const cite = (i) => {
    const el = document.createElement("span");
    el.className = "cite";
    el.dataset.i = i;
    el.textContent = stamp(LINES[i][0]);
    return el;
  };
  const point = (i) => {
    playhead.style.setProperty("--p", `${(LINES[i][0] / 60) * 100}%`);
    document.querySelectorAll("#view-qa .cite").forEach((el) => el.classList.toggle("on", Number(el.dataset.i) === i));
  };
  $("view-qa").addEventListener("click", (event) => {
    const el = event.target.closest(".cite");
    if (el) point(Number(el.dataset.i));
  });
  let asking = 0;
  let asked = -1;
  const ask = async (n) => {
    const run = ++asking;
    const live = () => run === asking;
    asked = n;
    const answer = ANSWERS[n];
    const question = chips[n].textContent;
    chips.forEach((c, k) => c.setAttribute("aria-pressed", String(k === n)));
    qaA.replaceChildren();
    qaSrc.replaceChildren();
    qaSrc.hidden = true;
    qaFoot.hidden = true;
    qaQ.textContent = "";
    if (!still) {
      qaTyped.classList.remove("placeholder");
      for (let k = 1; k <= question.length && live(); k++) { qaTyped.textContent = question.slice(0, k); await wait(42); }
      if (!live()) return;
      await wait(240);
      if (!live()) return;
    }
    qaTyped.textContent = T.askHint;
    qaTyped.classList.add("placeholder");
    qaQ.textContent = question;
    if (!still) {
      qaState.hidden = false;
      $("qa-state-text").textContent = T.finding;
      await wait(600);
      if (!live()) return;
      $("qa-state-text").textContent = T.answering;
      await wait(650);
      if (!live()) return;
      qaState.hidden = true;
    }
    qaFoot.textContent = T.answered(answer.secs);
    if (!answer.claims.length) {
      const none = document.createElement("span");
      none.className = "qa-none";
      none.textContent = T.notFound;
      qaA.append(none);
      qaFoot.hidden = false;
      return;
    }
    for (const [text, src] of answer.claims) {
      const span = document.createElement("span");
      span.className = "claim" + (still ? "" : " pre");
      span.append(text.endsWith(T.stop) ? text.slice(0, -T.stop.length) : text);
      src.forEach((i) => span.append(cite(i)));
      span.append(T.stop);
      if (qaA.childNodes.length) qaA.append(T.gap);
      qaA.append(span);
      if (!still) { await wait(40); span.classList.remove("pre"); await wait(380); if (!live()) return; }
    }
    const used = [...new Set(answer.claims.flatMap(([, src]) => src))].sort((x, y) => x - y);
    const title = document.createElement("p");
    title.className = "qa-src-title";
    title.textContent = T.sources(used.length);
    qaSrc.append(title);
    used.forEach((i) => {
      const row = document.createElement("div");
      row.className = "src";
      const text = document.createElement("div");
      const en = document.createElement("p");
      const who = document.createElement("span");
      who.className = `who v-${LINES[i][2]}`;
      who.textContent = NAMES[LINES[i][2]];
      en.append(who, LINES[i][3]);
      const zh = document.createElement("p");
      zh.className = "zh";
      zh.textContent = ZH[i];
      text.append(en, zh);
      row.append(cite(i), text);
      qaSrc.append(row);
    });
    qaSrc.hidden = false;
    qaFoot.hidden = false;
    point(used[0]);
  };
  chips.forEach((chip, n) => chip.addEventListener("click", () => {
    if (chapter !== 4) $("ask").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    ask(n);
  }));

  // Chapter 5: the book plays the sentence that said the word, then the notch keeps the English and notes the
  // words still being learned underneath.
  const said = $("bk-said");
  const sayWords = [];
  [...said.childNodes].forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) { sayWords.push(node); return; }
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((piece) => {
      if (!piece.trim()) { frag.append(piece); return; }
      const word = document.createElement("span");
      word.textContent = piece;
      frag.append(word);
      sayWords.push(word);
    });
    node.replaceWith(frag);
  });
  const playButton = $("bk-play");
  const meaning = $("bk-zh");
  let listening = 0;
  const quiet = () => {
    said.classList.remove("playing");
    sayWords.forEach((w) => w.classList.remove("on"));
    playButton.classList.remove("on");
  };
  const hush = () => { listening++; quiet(); };
  const listen = async (thenMeaning) => {
    const run = ++listening;
    const live = () => run === listening;
    quiet();
    said.classList.add("playing");
    playButton.classList.add("on");
    const [start, end] = LINES[12];
    for (const word of sayWords) {
      word.classList.add("on");
      await wait(((end - start) * 1000) / sayWords.length);
      if (!live()) return;
    }
    await wait(350);
    if (!live()) return;
    quiet();
    if (!thenMeaning) return;
    await wait(500);
    if (live()) meaning.classList.add("shown");
  };
  playButton.addEventListener("click", () => listen(false));
  meaning.addEventListener("click", (event) => { if (event.target.closest(".bk-link")) meaning.classList.add("shown"); });

  const GLOSSED = [
    { who: "d", text: LINES[12][3], notes: [["own", "负责"]] },
    { who: "r", text: LINES[13][3], notes: [["sounds good", "好的，没问题"]] },
    { who: "r", text: LINES[14][3], notes: [["staging database", "测试数据库"]] },
    { who: "s", text: LINES[16][3], notes: [["retention policy", "保留策略"]] },
  ];
  // A note shows once the last word of its term has been heard.
  GLOSSED.forEach((s) => {
    const words = s.text.split(" ").map((w) => w.toLowerCase().replace(/[^a-z']/g, ""));
    s.at = s.notes.map(([term]) => words.indexOf(term.split(" ").pop()) + 1);
  });
  let part = "";
  let noted = -1;
  const showGloss = (s, n) => {
    const words = s.text.split(" ");
    setTr(n >= words.length ? s.text : words.slice(0, n).join(" ").replace(/[.,]$/, ""), "");
    const shown = s.notes.filter((_, k) => s.at[k] <= n);
    if (shown.length === noted) return;
    const fresh = shown.length > Math.max(noted, 0);
    noted = shown.length;
    setOr(shown.map(([term, mean], k) => (k ? '<span class="gl-dot">&ensp;·&ensp;</span>' : "") +
      `<span class="gl${fresh && k === shown.length - 1 ? " new" : ""}"><span class="gl-en">${term}</span> <span class="gl-zh">${mean}</span></span>`).join(""));
  };
  const glossFirst = () => {
    const s = GLOSSED[0];
    stage.dataset.who = s.who;
    noted = -1;
    showGloss(s, s.text.split(" ").length);
  };
  let glossing = false;
  const glossReplay = async () => {
    if (glossing || still) return;
    glossing = true;
    const on = () => chapter === 5 && part === "notes";
    for (let round = 1; on(); round++) {
      await wait(round === 1 ? 2600 : 2400);
      if (!on()) break;
      const s = GLOSSED[round % GLOSSED.length];
      const words = s.text.split(" ");
      stage.dataset.who = s.who;
      noted = -1;
      showGloss(s, 0);
      island.classList.add("talking");
      for (let n = 1; n <= words.length && on(); n++) {
        while (document.hidden) await wait(300);
        if (!on()) break;
        showGloss(s, n);
        await wait(260 + Math.random() * 140);
      }
      if (on()) island.classList.remove("talking");
    }
    glossing = false;
  };
  const vocab = (p) => {
    const next = p < 0.35 ? "book" : "notes";
    if (next === part) return;
    part = next;
    stage.dataset.part = part;
    hush();
    if (part === "book") {
      island.classList.remove("open", "talking");
      showCallout("");
      stage.dataset.who = "";
      meaning.classList.toggle("shown", still);
      if (!still) setTimeout(() => { if (chapter === 5 && part === "book") listen(true); }, 900);
    } else {
      island.classList.add("open");
      glossFirst();
      showCallout(T.glossMode, "var(--gloss)");
      glossReplay();
    }
  };

  // ---------- Which chapter is being read ----------
  const steps = [...document.querySelectorAll(".step")];
  const stageWrap = document.querySelector(".stage-wrap");
  const story = $("story");
  story.classList.add("live");
  const chapterLinks = [...document.querySelectorAll(".chapters a")];
  const spyLinks = [...document.querySelectorAll(".nav-links a[data-spy]")];
  const statement = $("statement");
  const HUES = { 0: 232, 1: 286, 2: 196, 3: 150, 4: 318, 5: 18, more: 214, local: 150, pricing: 262, faq: 232 };
  let hue = 232;
  const readingLine = () => {
    if (window.innerWidth <= 960) {
      const bottom = Math.min(stageWrap.getBoundingClientRect().bottom, window.innerHeight);
      return bottom + (window.innerHeight - bottom) * 0.3;
    }
    return window.innerHeight * 0.5;
  };
  const enter = (i) => {
    chapter = i;
    stage.dataset.ch = i;
    stage.dataset.who = ["s", "s", "r", "", "", ""][i];
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
    island.classList.toggle("open", i <= 2);
    island.classList.remove("talking");
    if (i !== 1 && i !== 2) showCallout("");
    fixPhase = -1;
    engineShown = "";
    part = "";
    delete stage.dataset.part;
    hush();
    if (i === 0) { opening(); replay(); }
    if (i === 4) { rewrite(1); if (asked < 0) ask(0); }
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    const line = readingLine();
    let i = 0;
    let p = 0;
    steps.forEach((s, k) => {
      const box = s.getBoundingClientRect();
      if (box.top <= line) { i = k; p = clamp((line - box.top) / box.height); }
    });
    if (i !== chapter) enter(i);
    if (i === 1) correction(p);
    if (i === 2) showEngine(enginePicked || (p < 0.5 ? "apple" : "nemotron"));
    if (i === 3) rewrite(p);
    if (i === 5) vocab(p);
    chapterLinks.forEach((a) => {
      const k = Number(a.dataset.ch);
      a.querySelector("b").style.setProperty("--f", k < i ? 1 : k === i ? p.toFixed(3) : 0);
      a.classList.toggle("on", k === i);
    });

    // Sections after the story: the nav link and the glow follow them.
    let zone = story.getBoundingClientRect().bottom > vh * 0.5 ? "story" : "";
    ["more", "local", "pricing", "faq"].forEach((id) => { if ($(id).getBoundingClientRect().top <= vh * 0.5) zone = id; });
    spyLinks.forEach((a) => a.classList.toggle("on", a.dataset.spy === zone && (zone !== "story" || i > 0)));
    const next = zone === "story" || !zone ? HUES[i] : HUES[zone];
    if (next !== hue) { hue = next; document.documentElement.style.setProperty("--hue", hue); }

    if (statement.classList.contains("lit")) {
      const top = statement.getBoundingClientRect().top;
      statement.style.setProperty("--p", clamp((vh * 0.88 - top) / (vh * 0.5)).toFixed(3));
    }
  };

  // The statement lights up character by character as it is read.
  if (!still) {
    let n = 0;
    const light = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          [...child.textContent].forEach((ch) => {
            const span = document.createElement("span");
            span.textContent = ch;
            span.style.setProperty("--i", n++);
            frag.append(span);
          });
          child.replaceWith(frag);
        } else {
          light(child);
        }
      });
    };
    statement.setAttribute("aria-label", statement.textContent);
    light(statement);
    statement.style.setProperty("--n", n);
    statement.classList.add("lit");
  }

  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(update));
  update();

  // On arrival the notch opens and the replay starts.
  if (!still && chapter === 0) {
    island.classList.remove("open");
    setTimeout(() => { if (chapter <= 2) island.classList.add("open"); }, 1100);
  }
  if (chapter === 0) replay();

  // ---------- Tiles: a soft light follows the pointer ----------
  document.querySelectorAll(".tile").forEach((tile) => {
    tile.addEventListener("pointermove", (event) => {
      const box = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", `${event.clientX - box.left}px`);
      tile.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
  });

  // ---------- Things below the fold rise into place and come alive when reached ----------
  if (!still && "IntersectionObserver" in window) {
    const countUp = (el) => {
      const to = Number(el.dataset.count);
      const unit = el.querySelector("small").outerHTML;
      const started = performance.now();
      const tick = (now) => {
        const k = clamp((now - started) / 1000);
        el.innerHTML = Math.round(to * (1 - Math.pow(1 - k, 3))) + unit;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const rise = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("pre");
        rise.unobserve(entry.target);
        const count = entry.target.querySelector("[data-count]");
        if (count) countUp(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".rise").forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("pre"); rise.observe(el); }
    });

    // Loops that run only while their tile is on screen.
    const whileShown = (el, threshold, loop) => {
      let shown = false;
      let running = false;
      new IntersectionObserver(([entry]) => {
        shown = entry.isIntersecting;
        if (!shown || running) return;
        running = true;
        loop(() => shown).then(() => { running = false; });
      }, { threshold }).observe(el);
    };

    // The import tile works through its file.
    const bar = $("job-bar");
    const jobText = $("job-text");
    whileShown(bar, 0.5, async (shown) => {
      while (shown()) {
        for (const [w, text] of [6, 34, 58, 84, 100].map((w, k) => [w, T.importSteps[k]])) {
          if (!shown()) return;
          bar.style.setProperty("--j", `${w}%`);
          jobText.textContent = `${T.importFile} · ${text}`;
          await wait(w === 100 ? 2800 : 950);
        }
        bar.style.transition = "none";
        bar.style.setProperty("--j", "0%");
        await wait(60);
        bar.style.transition = "";
      }
    });

    // Dictation types the sentence as it is heard.
    const composer = $("composer");
    const composerText = $("composer-text");
    const composerState = $("composer-state");
    const dictated = composerText.textContent;
    whileShown(composer, 0.4, async (shown) => {
      await wait(1400);
      while (shown()) {
        composerText.textContent = "";
        composer.classList.add("live");
        composerState.textContent = T.dictating;
        await wait(700);
        const words = dictated.split(" ");
        for (let n = 1; n <= words.length; n++) { composerText.textContent = words.slice(0, n).join(" "); await wait(230 + Math.random() * 120); }
        composer.classList.remove("live");
        composerState.textContent = T.dictated;
        await wait(3200);
      }
    });
  }

  // ---------- Shortcuts you can press on this page ----------
  const presses = new Map([...document.querySelectorAll(".press")].map((el) => [el.dataset.key, el]));
  const hit = (key) => {
    const el = presses.get(key);
    if (!el) return;
    el.classList.remove("hit");
    void el.offsetWidth;
    el.classList.add("hit");
    clearTimeout(el.hitTimer);
    el.hitTimer = setTimeout(() => el.classList.remove("hit"), 1600);
  };
  presses.forEach((el, key) => el.addEventListener("click", () => hit(key)));
  document.addEventListener("keydown", (event) => {
    if (!event.ctrlKey || !event.altKey) return;
    const key = (event.code || "").replace("Key", "");
    if (presses.has(key)) { event.preventDefault(); hit(key); }
  });
})();
