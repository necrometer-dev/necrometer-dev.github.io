// Phase 2 hook: set this URL to your private cloud API gateway or Cloudflare Worker
// to enable live POST submissions ({ contact, workloads, note, submitted_at }).
// Leave empty for Phase 1 static mode.
const WAITLIST_ENDPOINT = "";

const API_EXAMPLES = {
  edgar: {
    method: "GET",
    route: "/v1/edgar/filings?ticker=NVDA&form=10-K&limit=3",
    curl: `curl "https://api.necrometer.dev/v1/edgar/filings?ticker=NVDA&form=10-K&limit=3" \\
  -H "Authorization: Bearer ncm_live_..."`,
  },
  knowledge: {
    method: "POST",
    route: "/v1/knowledge/query",
    curl: `curl -X POST "https://api.necrometer.dev/v1/knowledge/query" \\
  -H "Authorization: Bearer ncm_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "ticker": "NVDA",
    "query": "Data center guidance changes over the last two quarters"
  }'`,
  },
  openbb: {
    method: "GET",
    route: "/v1/openbb/equity/quote?symbol=NVDA",
    curl: `curl "https://api.necrometer.dev/v1/openbb/equity/quote?symbol=NVDA" \\
  -H "Authorization: Bearer ncm_live_..."`,
  },
  trade: {
    method: "POST",
    route: "/v1/trade/orders",
    curl: `curl -X POST "https://api.necrometer.dev/v1/trade/orders" \\
  -H "Authorization: Bearer ncm_live_..." \\
  -H "X-Broker-Key: alpaca_byok_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "symbol": "NVDA",
    "qty": 1,
    "side": "buy",
    "type": "limit"
  }'`,
  },
};

(() => {
  const themeToggle = document.getElementById("theme-toggle");
  const tabs = Array.from(document.querySelectorAll(".ant-tab[data-service]"));
  const jumpLinks = Array.from(document.querySelectorAll("[data-jump-service]"));
  const previewMethod = document.getElementById("preview-method");
  const previewRoute = document.getElementById("preview-route");
  const curlSnippet = document.getElementById("curl-snippet");
  const heroRequestCta = document.getElementById("hero-request-cta");

  const form = document.getElementById("access-form");
  const contactInput = document.getElementById("contact");
  const noteInput = document.getElementById("note");
  const errorEl = document.getElementById("form-error");
  const submitBtn = document.getElementById("submit-btn");
  const resultEl = document.getElementById("form-result");
  const resultTitle = document.getElementById("result-title");
  const resultMessage = document.getElementById("result-message");
  const resultPayload = document.getElementById("result-payload");
  const copyRequestBtn = document.getElementById("copy-request-btn");
  const copyCurlBtn = document.getElementById("copy-curl-btn");

  let lastPayloadText = "";

  // Theme toggle (Ant Design light/dark)
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    try {
      localStorage.setItem("ncm-theme-v2", theme);
    } catch {
      // ignore storage errors
    }
  }

  if (themeToggle) {
    const initial = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    themeToggle.setAttribute(
      "aria-label",
      initial === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  // Ant underline tabs switcher
  function selectService(serviceKey) {
    const example = API_EXAMPLES[serviceKey];
    if (!example) return;

    tabs.forEach((tab) => {
      const isMatch = tab.getAttribute("data-service") === serviceKey;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    if (previewMethod) {
      previewMethod.textContent = example.method;
      previewMethod.classList.toggle("ant-tag-green", example.method === "GET");
      previewMethod.classList.toggle("ant-tag-purple", example.method !== "GET");
    }
    if (previewRoute) previewRoute.textContent = example.route;
    if (curlSnippet) curlSnippet.textContent = example.curl;
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const serviceKey = tab.getAttribute("data-service");
      if (serviceKey) selectService(serviceKey);
    });
  });

  jumpLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const serviceKey = link.getAttribute("data-jump-service");
      if (serviceKey) selectService(serviceKey);
    });
  });

  if (heroRequestCta && contactInput) {
    heroRequestCta.addEventListener("click", () => {
      window.setTimeout(() => contactInput.focus({ preventScroll: true }), 350);
    });
  }

  function setError(message) {
    if (!message) {
      errorEl.hidden = true;
      errorEl.textContent = "";
      return;
    }
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  async function copyText(text, button, defaultLabel) {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        button.textContent = "Copied";
      } catch {
        button.textContent = "Failed";
      }
      document.body.removeChild(area);
    }
    window.setTimeout(() => {
      button.textContent = defaultLabel;
    }, 1800);
  }

  function showResult({ title, message, payload }) {
    lastPayloadText = JSON.stringify(payload, null, 2);
    resultTitle.textContent = title;
    resultMessage.textContent = message;
    resultPayload.textContent = lastPayloadText;
    resultEl.hidden = false;
  }

  if (copyCurlBtn) {
    const defaultLabel = copyCurlBtn.textContent;
    copyCurlBtn.addEventListener("click", () => {
      const targetId = copyCurlBtn.getAttribute("data-copy-target");
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        copyText(target.textContent.trim(), copyCurlBtn, defaultLabel);
      }
    });
  }

  if (copyRequestBtn) {
    const defaultLabel = copyRequestBtn.textContent;
    copyRequestBtn.addEventListener("click", () => {
      if (lastPayloadText) {
        copyText(lastPayloadText, copyRequestBtn, defaultLabel);
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setError("");

      const contact = contactInput.value.trim();
      const note = noteInput.value.trim();
      const workloads = Array.from(
        form.querySelectorAll('input[name="workloads"]:checked')
      ).map((el) => el.value);

      if (!contact) {
        setError("Enter an email address or GitHub handle.");
        contactInput.focus();
        return;
      }

      if (workloads.length === 0) {
        setError("Select at least one workload.");
        return;
      }

      const payload = {
        contact,
        workloads,
        ...(note ? { note } : {}),
        submitted_at: new Date().toISOString(),
      };

      if (!WAITLIST_ENDPOINT) {
        showResult({
          title: "Request ready",
          message:
            "Private beta keys are issued in waves while the automated key gateway rolls out. No data was sent externally — copy your request payload below.",
          payload,
        });
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";

      try {
        const res = await fetch(WAITLIST_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        let responseBody = null;
        try {
          responseBody = await res.json();
        } catch {
          responseBody = null;
        }

        if (!res.ok) {
          const errMsg =
            (responseBody && (responseBody.error || responseBody.message)) ||
            `Request failed (${res.status}).`;
          setError(errMsg);
          return;
        }

        showResult({
          title: "Request received",
          message:
            (responseBody && responseBody.message) ||
            "Your beta request is queued. Keys are issued in waves.",
          payload: responseBody || payload,
        });
        form.reset();
      } catch {
        setError("Unable to reach the waitlist gateway. Please try again later.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Request API Key";
      }
    });
  }
})();
