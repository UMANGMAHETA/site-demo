(() => {
  "use strict";

  const state = {
    currentStep: 1,
    highestStep: 1,
    mobile: "",
    loanAmount: 200000,
    fullName: "",
    email: "",
    address: "",
    pincode: "",
    tenure: 24,
    purpose: "",
    pan: "",
    refId: `KRZ-${Math.floor(10000 + Math.random() * 89999)}`,
    payMethod: "upi",
    upiApp: "Google Pay",
    bank: "HDFC Bank",
    txnId: ""
  };

  const ANNUAL_RATE = 11.99;
  const AGENT_PRICE = 999;

  // Views
  const siteHeader = document.getElementById("siteHeader");
  const landingView = document.getElementById("landingView");
  const paymentView = document.getElementById("paymentView");
  const appCard = document.getElementById("loan-application");

  // Stepper
  const stepTitleMini = document.getElementById("stepTitleMini");
  const stepCounterLabel = document.getElementById("stepCounterLabel");
  const stepperProgressBar = document.getElementById("stepperProgressBar");
  const pBars = Array.from(document.querySelectorAll(".p-bar"));
  const stepPanels = {
    1: document.getElementById("step1Form"),
    2: document.getElementById("step2Form"),
    3: document.getElementById("step3Panel"),
    4: document.getElementById("step4Panel")
  };

  // Step 1
  const step1Form = document.getElementById("step1Form");
  const mobileInput = document.getElementById("mobileInput");
  const mobileWrap = document.getElementById("mobileWrap");
  const mobileValidIcon = document.getElementById("mobileValidIcon");
  const mobileError = document.getElementById("mobileError");
  const loanAmountRange = document.getElementById("loanAmountRange");
  const loanAmountDisplay = document.getElementById("loanAmountDisplay");
  const step1EmiPreview = document.getElementById("step1EmiPreview");
  const amtChips = Array.from(document.querySelectorAll(".amt-chip"));

  // Step 2
  const step2Form = document.getElementById("step2Form");
  const fullNameInput = document.getElementById("fullNameInput");
  const emailInput = document.getElementById("emailInput");
  const addressInput = document.getElementById("addressInput");
  const pincodeInput = document.getElementById("pincodeInput");
  const pincodeValidIcon = document.getElementById("pincodeValidIcon");
  const panInput = document.getElementById("panInput");
  const panValidIcon = document.getElementById("panValidIcon");
  const tenureInput = document.getElementById("tenureInput");
  const purposeSelect = document.getElementById("purposeSelect");
  const tChips = Array.from(document.querySelectorAll(".t-chip"));

  // Step 3 & 4
  const consentCheckbox = document.getElementById("consentCheckbox");
  const consentError = document.getElementById("consentError");
  const submitVerifyBtn = document.getElementById("submitVerifyBtn");
  const offerUserName = document.getElementById("offerUserName");
  const offerAmount = document.getElementById("offerAmount");
  const offerEmi = document.getElementById("offerEmi");
  const offerTenure = document.getElementById("offerTenure");
  const goToPaymentBtn = document.getElementById("goToPaymentBtn");

  // Payment
  const backToOfferBtn = document.getElementById("backToOfferBtn");
  const checkoutContent = document.getElementById("checkoutContent");
  const paymentSuccessCard = document.getElementById("paymentSuccessCard");
  const pmBtns = Array.from(document.querySelectorAll(".pm-btn"));
  const pmPanels = {
    upi: document.getElementById("payTab-upi"),
    card: document.getElementById("payTab-card"),
    netbanking: document.getElementById("payTab-netbanking")
  };
  const upiBtns = Array.from(document.querySelectorAll(".upi-btn"));
  const bankBtns = Array.from(document.querySelectorAll(".bank-btn"));
  const upiIdInput = document.getElementById("upiIdInput");
  const cardNumInput = document.getElementById("cardNumInput");
  const cardBrandBadge = document.getElementById("cardBrandBadge");
  const cardExpiryInput = document.getElementById("cardExpiryInput");
  const cardCvvInput = document.getElementById("cardCvvInput");
  const payNowBtn = document.getElementById("payNowBtn");
  const downloadReceiptBtn = document.getElementById("downloadReceiptBtn");
  const newApplicationBtn = document.getElementById("newApplicationBtn");

  const STEP_TITLES = {
    1: "Mobile & Amount",
    2: "Inquiry Form",
    3: "Verify Details",
    4: "Loan Offer"
  };

  function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN");
  }

  function calculateEMI(principal, annualRate, months) {
    const r = annualRate / 12 / 100;
    const n = Number(months) || 24;
    if (r === 0) return Math.round(principal / n);
    const factor = Math.pow(1 + r, n);
    return Math.round((principal * r * factor) / (factor - 1));
  }

  function setErr(el, errEl, msg, wrapEl = null) {
    if (errEl) errEl.textContent = msg || "";
    const target = wrapEl || el;
    if (target) target.classList.toggle("invalid", Boolean(msg));
  }

  function setLoading(btn, isLoading) {
    if (!btn) return;
    const txt = btn.querySelector(".btn-text");
    const spin = btn.querySelector(".btn-spinner");
    btn.disabled = isLoading;
    if (spin) spin.hidden = !isLoading;
    if (txt) txt.style.opacity = isLoading ? "0.75" : "1";
  }

  // ---------------- Stepper ----------------
  function goToStep(step) {
    state.currentStep = step;
    if (step > state.highestStep) state.highestStep = step;

    Object.entries(stepPanels).forEach(([key, panel]) => {
      panel.classList.toggle("active", Number(key) === step);
    });

    stepTitleMini.textContent = STEP_TITLES[step];
    stepCounterLabel.textContent = `${step} / 4`;
    stepperProgressBar.setAttribute("aria-valuenow", String(step));

    pBars.forEach((bar) => {
      const n = Number(bar.dataset.stepNav);
      bar.classList.toggle("active", n === step);
      bar.classList.toggle("completed", n < step || (n <= state.highestStep && n !== step));
    });

    if (step === 3) populateVerify();
    if (step === 4) populateOffer();

    appCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  pBars.forEach((bar) => {
    bar.addEventListener("click", () => {
      const target = Number(bar.dataset.stepNav);
      if (target <= state.highestStep && target !== state.currentStep) goToStep(target);
    });
  });

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(Number(btn.dataset.back)));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(Number(btn.dataset.jump)));
  });

  // ---------------- Step 1 ----------------
  function updateAmountUI(amount) {
    const val = Number(amount);
    state.loanAmount = val;
    loanAmountRange.value = String(val);
    loanAmountDisplay.textContent = formatINR(val);

    const min = Number(loanAmountRange.min);
    const max = Number(loanAmountRange.max);
    const pct = ((val - min) / (max - min)) * 100;
    document.documentElement.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);

    const emi = calculateEMI(val, ANNUAL_RATE, state.tenure);
    step1EmiPreview.textContent = `Est. EMI ${formatINR(emi)}/mo • ${state.tenure} months`;

    amtChips.forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.amount) === val);
    });
  }

  loanAmountRange.addEventListener("input", (e) => updateAmountUI(e.target.value));
  amtChips.forEach((chip) => {
    chip.addEventListener("click", () => updateAmountUI(chip.dataset.amount));
  });

  mobileInput.addEventListener("input", (e) => {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
    e.target.value = cleaned;
    setErr(mobileInput, mobileError, "", mobileWrap);
    mobileValidIcon.hidden = !/^[6-9]\d{9}$/.test(cleaned);
  });

  step1Form.addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = mobileInput.value.trim();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setErr(mobileInput, mobileError, "Enter a valid 10-digit mobile number.", mobileWrap);
      mobileInput.focus();
      return;
    }
    state.mobile = phone;
    setErr(mobileInput, mobileError, "", mobileWrap);
    goToStep(2);
  });

  // ---------------- Step 2 ----------------
  pincodeInput.addEventListener("input", (e) => {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 6);
    e.target.value = cleaned;
    setErr(pincodeInput, document.getElementById("pincodeError"), "");
    pincodeValidIcon.hidden = !/^[1-9]\d{5}$/.test(cleaned);
  });

  panInput.addEventListener("input", (e) => {
    const cleaned = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    e.target.value = cleaned;
    setErr(panInput, document.getElementById("panError"), "");
    panValidIcon.hidden = !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleaned);
  });

  [
    [fullNameInput, "fullNameError"],
    [emailInput, "emailError"],
    [addressInput, "addressError"]
  ].forEach(([el, errId]) => {
    el.addEventListener("input", () => setErr(el, document.getElementById(errId), ""));
  });

  tChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const m = chip.dataset.tenure;
      tenureInput.value = m;
      state.tenure = Number(m);
      tChips.forEach((c) => c.classList.toggle("active", c === chip));
      document.getElementById("tenureError").textContent = "";
      updateAmountUI(state.loanAmount);
    });
  });

  purposeSelect.addEventListener("change", () => {
    state.purpose = purposeSelect.value;
    setErr(purposeSelect, document.getElementById("purposeError"), "");
  });

  step2Form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    let first = null;

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const address = addressInput.value.trim();
    const pincode = pincodeInput.value.trim();
    const pan = panInput.value.trim().toUpperCase();
    const tenure = tenureInput.value.trim();
    const purpose = purposeSelect.value.trim();

    if (fullName.length < 2 || !/^[a-zA-Z.'\-\s]+$/.test(fullName)) {
      setErr(fullNameInput, document.getElementById("fullNameError"), "Enter your full name as per PAN.");
      ok = false;
      first = first || fullNameInput;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setErr(emailInput, document.getElementById("emailError"), "Enter a valid email address.");
      ok = false;
      first = first || emailInput;
    }

    if (address.length < 8) {
      setErr(addressInput, document.getElementById("addressError"), "Enter your complete address.");
      ok = false;
      first = first || addressInput;
    }

    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setErr(pincodeInput, document.getElementById("pincodeError"), "Enter 6-digit pincode.");
      ok = false;
      first = first || pincodeInput;
    }

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
      setErr(panInput, document.getElementById("panError"), "Valid PAN: ABCDE1234F");
      ok = false;
      first = first || panInput;
    }

    if (!tenure) {
      document.getElementById("tenureError").textContent = "Select tenure.";
      ok = false;
    }

    if (!purpose) {
      setErr(purposeSelect, document.getElementById("purposeError"), "Please select purpose of loan.");
      ok = false;
      first = first || purposeSelect;
    }

    if (!ok) {
      if (first) first.focus();
      return;
    }

    state.fullName = fullName;
    state.email = email;
    state.address = address;
    state.pincode = pincode;
    state.pan = pan;
    state.tenure = Number(tenure);
    state.purpose = purpose;

    goToStep(3);
  });

  // ---------------- Step 3 ----------------
  function populateVerify() {
    document.getElementById("vAmount").textContent = formatINR(state.loanAmount);
    document.getElementById("vMobile").textContent = `+91 ${state.mobile}`;
    document.getElementById("vTenure").textContent = `${state.tenure}m`;
    document.getElementById("vPurpose").textContent = state.purpose;
    document.getElementById("vName").textContent = state.fullName;
    document.getElementById("vPan").textContent = state.pan;
    document.getElementById("vPincode").textContent = state.pincode;
    document.getElementById("vEmail").textContent = state.email;
    document.getElementById("vAddress").textContent = state.address;
  }

  consentCheckbox.addEventListener("change", () => {
    if (consentCheckbox.checked) consentError.textContent = "";
  });

  submitVerifyBtn.addEventListener("click", () => {
    if (!consentCheckbox.checked) {
      consentError.textContent = "Please accept authorization to continue.";
      return;
    }

    setLoading(submitVerifyBtn, true);
    setTimeout(() => {
      setLoading(submitVerifyBtn, false);
      goToStep(4);
    }, 550);
  });

  // ---------------- Step 4 ----------------
  function populateOffer() {
    const first = state.fullName.split(" ")[0] || "Applicant";
    const emi = calculateEMI(state.loanAmount, ANNUAL_RATE, state.tenure);

    offerUserName.textContent = first;
    offerAmount.textContent = formatINR(state.loanAmount);
    offerEmi.textContent = `${formatINR(emi)}/mo`;
    offerTenure.textContent = `${state.tenure} Months`;
  }

  // ---------------- Payment View ----------------
  function showPayment() {
    document.getElementById("payRefId").textContent = `REF: ${state.refId}`;
    document.getElementById("payApplicantName").textContent = state.fullName || "Applicant";
    document.getElementById("payApplicantMobile").textContent = state.mobile;
    document.getElementById("payLoanSummary").textContent = `${formatINR(state.loanAmount)} • ${state.tenure}m`;

    checkoutContent.hidden = false;
    paymentSuccessCard.hidden = true;
    landingView.hidden = true;
    siteHeader.hidden = true;
    paymentView.hidden = false;

    if (window.location.hash !== "#payment") {
      history.pushState({ page: "payment" }, "", "#payment");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showLanding() {
    paymentView.hidden = true;
    siteHeader.hidden = false;
    landingView.hidden = false;
    if (window.location.hash === "#payment") {
      history.replaceState(null, "", "#loan-application");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  goToPaymentBtn.addEventListener("click", showPayment);
  backToOfferBtn.addEventListener("click", showLanding);

  window.addEventListener("popstate", () => {
    if (window.location.hash === "#payment" && paymentView.hidden && state.highestStep >= 4) {
      showPayment();
    } else if (window.location.hash !== "#payment" && !paymentView.hidden) {
      paymentView.hidden = true;
      siteHeader.hidden = false;
      landingView.hidden = false;
    }
  });

  pmBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = btn.dataset.payTab;
      state.payMethod = m;
      pmBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      Object.entries(pmPanels).forEach(([k, p]) => p.classList.toggle("active", k === m));
    });
  });

  upiBtns.forEach((b) => {
    b.addEventListener("click", () => {
      state.upiApp = b.dataset.upiApp;
      upiBtns.forEach((x) => x.classList.toggle("active", x === b));
    });
  });

  bankBtns.forEach((b) => {
    b.addEventListener("click", () => {
      state.bank = b.dataset.bank;
      bankBtns.forEach((x) => x.classList.toggle("active", x === b));
    });
  });

  cardNumInput.addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    e.target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    setErr(cardNumInput, document.getElementById("cardNumError"), "");

    if (digits.startsWith("4")) {
      cardBrandBadge.textContent = "VISA";
      cardBrandBadge.hidden = false;
    } else if (/^5[1-5]/.test(digits)) {
      cardBrandBadge.textContent = "MASTERCARD";
      cardBrandBadge.hidden = false;
    } else if (/^(60|65|81|82)/.test(digits)) {
      cardBrandBadge.textContent = "RUPAY";
      cardBrandBadge.hidden = false;
    } else {
      cardBrandBadge.hidden = true;
    }
  });

  cardExpiryInput.addEventListener("input", (e) => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    setErr(cardExpiryInput, document.getElementById("cardExpiryError"), "");
  });

  cardCvvInput.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setErr(cardCvvInput, document.getElementById("cardCvvError"), "");
  });

  upiIdInput.addEventListener("input", () => {
    setErr(upiIdInput, document.getElementById("upiError"), "");
  });

  function validatePay() {
    if (state.payMethod === "upi") {
      const id = upiIdInput.value.trim();
      if (id && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(id)) {
        setErr(upiIdInput, document.getElementById("upiError"), "Enter a valid UPI ID (e.g. name@okaxis) or leave blank.");
        upiIdInput.focus();
        return false;
      }
      return true;
    }
    if (state.payMethod === "card") {
      const num = cardNumInput.value.replace(/\s/g, "");
      const exp = cardExpiryInput.value.trim();
      const cvv = cardCvvInput.value.trim();
      let ok = true;
      if (num.length < 16) { setErr(cardNumInput, document.getElementById("cardNumError"), "Enter 16-digit card number."); ok = false; }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) { setErr(cardExpiryInput, document.getElementById("cardExpiryError"), "Use MM/YY."); ok = false; }
      if (cvv.length < 3) { setErr(cardCvvInput, document.getElementById("cardCvvError"), "Enter CVV."); ok = false; }
      return ok;
    }
    return true;
  }

  payNowBtn.addEventListener("click", () => {
    if (!validatePay()) return;
    setLoading(payNowBtn, true);
    setTimeout(() => {
      setLoading(payNowBtn, false);
      state.txnId = `TXN-KRZ-${Math.floor(100000 + Math.random() * 899999)}`;

      let label = `UPI (${state.upiApp})`;
      if (state.payMethod === "upi" && upiIdInput.value.trim()) label = `UPI (${upiIdInput.value.trim()})`;
      else if (state.payMethod === "card") label = `Card •••• ${cardNumInput.value.replace(/\s/g, "").slice(-4)}`;
      else if (state.payMethod === "netbanking") label = `NetBanking (${state.bank})`;

      document.getElementById("succName").textContent = state.fullName || "Applicant";
      document.getElementById("succTxnId").textContent = state.txnId;
      document.getElementById("succRefId").textContent = state.refId;
      document.getElementById("succLoanAmt").textContent = formatINR(state.loanAmount);
      document.getElementById("succPayMethod").textContent = label;

      checkoutContent.hidden = true;
      paymentSuccessCard.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 850);
  });

  downloadReceiptBtn.addEventListener("click", () => {
    const lines = [
      "KREDZA FINANCIAL SERVICES - PAYMENT RECEIPT",
      "===========================================",
      `Transaction ID   : ${state.txnId}`,
      `Application Ref  : ${state.refId}`,
      `Date             : ${new Date().toLocaleString("en-IN")}`,
      `Service          : Dedicated Loan Agent Priority Desk`,
      `Amount Paid      : INR ${AGENT_PRICE}.00 (Incl. 18% GST)`,
      "-------------------------------------------",
      `Applicant Name   : ${state.fullName}`,
      `Mobile           : +91 ${state.mobile}`,
      `Email            : ${state.email}`,
      `PAN              : ${state.pan}`,
      `Loan Request     : INR ${state.loanAmount.toLocaleString("en-IN")} (${state.tenure} Months)`,
      `Purpose          : ${state.purpose}`,
      "-------------------------------------------",
      `Assigned Advisor : Aarav Verma (#KZ-AG-409)`,
      "Status           : Confirmed - Callback within 15 minutes"
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Kredza-Receipt-${state.refId}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  newApplicationBtn.addEventListener("click", () => {
    step1Form.reset();
    step2Form.reset();
    mobileValidIcon.hidden = true;
    pincodeValidIcon.hidden = true;
    panValidIcon.hidden = true;
    consentCheckbox.checked = true;
    consentError.textContent = "";

    state.refId = `KRZ-${Math.floor(10000 + Math.random() * 89999)}`;
    state.mobile = "";
    state.fullName = "";
    state.email = "";
    state.address = "";
    state.pincode = "";
    state.pan = "";
    state.tenure = 24;
    state.purpose = "";
    state.highestStep = 1;

    tenureInput.value = "24";
    tChips.forEach((c) => c.classList.toggle("active", c.dataset.tenure === "24"));
    purposeSelect.value = "";
    setErr(purposeSelect, document.getElementById("purposeError"), "");
    updateAmountUI(200000);

    goToStep(1);
    showLanding();
  });

  // ---------------- Inline EMI Calculator Drawer ----------------
  const toggleEmiCalcBtn = document.getElementById("toggleEmiCalcBtn");
  const inlineEmiCalc = document.getElementById("inlineEmiCalc");
  const cAmtRange = document.getElementById("cAmtRange");
  const cTenRange = document.getElementById("cTenRange");
  const cRateRange = document.getElementById("cRateRange");
  const cAmtVal = document.getElementById("cAmtVal");
  const cTenVal = document.getElementById("cTenVal");
  const cRateVal = document.getElementById("cRateVal");
  const cMonthlyEmi = document.getElementById("cMonthlyEmi");
  const useCalcAmtBtn = document.getElementById("useCalcAmtBtn");

  function setSliderTrack(slider) {
    const min = Number(slider.min);
    const max = Number(slider.max);
    const val = Number(slider.value);
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);
  }

  function updateInlineCalc() {
    const p = Number(cAmtRange.value);
    const n = Number(cTenRange.value);
    const r = Number(cRateRange.value);

    setSliderTrack(cAmtRange);
    setSliderTrack(cTenRange);
    setSliderTrack(cRateRange);

    cAmtVal.textContent = formatINR(p);
    cTenVal.textContent = `${n} Months`;
    cRateVal.textContent = `${r.toFixed(2)}% p.a.`;
    cMonthlyEmi.textContent = formatINR(calculateEMI(p, r, n));
  }

  if (toggleEmiCalcBtn && inlineEmiCalc) {
    toggleEmiCalcBtn.addEventListener("click", () => {
      const opening = inlineEmiCalc.hidden;
      inlineEmiCalc.hidden = !opening;
      toggleEmiCalcBtn.textContent = opening ? "Hide Calculator" : "Calculate Your EMI";
      if (opening) updateInlineCalc();
    });

    [cAmtRange, cTenRange, cRateRange].forEach((s) => s.addEventListener("input", updateInlineCalc));

    useCalcAmtBtn.addEventListener("click", () => {
      const amt = Number(cAmtRange.value);
      const ten = Number(cTenRange.value);
      state.tenure = ten;
      tenureInput.value = String(ten);
      tChips.forEach((c) => c.classList.toggle("active", Number(c.dataset.tenure) === ten));
      updateAmountUI(amt);
      goToStep(1);
    });
  }

  // ---------------- Smooth Auto-Sliding Carousels ----------------
  function initAutoSlider(container, intervalMs) {
    if (!container || container.children.length < 2) return;
    let paused = false;

    const pause = () => { paused = true; };
    const resume = () => { paused = false; };

    container.addEventListener("mouseenter", pause);
    container.addEventListener("mouseleave", resume);
    container.addEventListener("touchstart", pause, { passive: true });
    container.addEventListener("touchend", () => setTimeout(resume, 2200), { passive: true });

    setInterval(() => {
      if (paused || document.hidden || !landingView || landingView.hidden) return;
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll <= 4) return;

      const firstCard = container.children[0];
      const stepPx = firstCard ? firstCard.getBoundingClientRect().width + 10 : 210;
      const nextLeft = container.scrollLeft + stepPx;

      if (nextLeft >= maxScroll - 4) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollTo({ left: nextLeft, behavior: "smooth" });
      }
    }, intervalMs);
  }

  initAutoSlider(document.getElementById("nbfcCarousel"), 2600);
  initAutoSlider(document.getElementById("reviewsCarousel"), 3200);

  updateAmountUI(state.loanAmount);
  updateInlineCalc();
})();
