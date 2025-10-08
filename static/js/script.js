const BACKEND_URL = 'http://72.60.211.147';
document.addEventListener("DOMContentLoaded", () => {

console.log("Script loaded.");

  /* ============================
     🧠 Deepfake Detector
  ============================ */
  const detectBtn = document.getElementById("detectBtn");
  if (detectBtn) {
    const urlInput = document.getElementById("urlInput");
    const resultBox = document.getElementById("result");

    detectBtn.addEventListener("click", async () => {
      const url = urlInput.value.trim();
      resultBox.style.display = "block";
      resultBox.className = "alert";

      if (!url) {
        resultBox.className = "alert alert-danger";
        resultBox.innerHTML = "⚠️ Please paste a URL before clicking Detect.";
        return;
      }

      // Disable button and show loading
      detectBtn.disabled = true;
      detectBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Analyzing...';
      
      resultBox.className = "alert alert-info";
      resultBox.innerHTML = `
        <div class="d-flex align-items-center">
          <div class="spinner-border spinner-border-sm me-3" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <div>
            <strong>Analyzing video...</strong><br>
            <small class="text-muted">This may take 30-90 seconds for video processing</small>
          </div>
        </div>
      `;
      
      // Add timeout warning after 30 seconds
      const timeoutWarning = setTimeout(() => {
        if (detectBtn.disabled) {
          resultBox.innerHTML = `
            <div class="d-flex align-items-center">
              <div class="spinner-border spinner-border-sm me-3" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <div>
                <strong>Still processing...</strong><br>
                <small class="text-muted">Large videos may take up to 2 minutes. Please wait.</small>
              </div>
            </div>
          `;
        }
      }, 30000);

      try {
        const res = await fetch(`${BACKEND_URL}/api/analyze-url?url=${encodeURIComponent(url)}`);
        const data = await res.json();
        
        clearTimeout(timeoutWarning);

        if (!res.ok) {
          resultBox.className = "alert alert-danger";
          resultBox.innerHTML = data.error || "Something went wrong.";
          return;
        }

        // Choose color based on result
        const isReal = data.label === "REAL";
        const circleColor = isReal ? "green" : "red";
        resultBox.className = isReal ? "alert alert-success" : "alert alert-danger";

        // Display structured output
        const thumbnailUrl = data.thumbnail ? `${BACKEND_URL}/thumbnail/${data.thumbnail}` : '';
        console.log('Thumbnail URL constructed:', thumbnailUrl); // Debug log
        console.log('API Response:', data); // Debug log
        resultBox.innerHTML = `
          <div class="row align-items-center">
            <div class="col-md-3 text-center">
              ${thumbnailUrl ? `<img src="${thumbnailUrl}" alt="Video Thumbnail" class="img-thumbnail" style="max-width: 100%; height: auto;" onerror="this.parentElement.innerHTML='<div class=\\"text-muted\\">Thumbnail failed to load</div>'">` : '<div class="text-muted">No thumbnail available</div>'}
            </div>
            <div class="col-md-6">
              <p class="mb-2"><b>Deepfake Score:</b> ${(data.deepfake * 100).toFixed(1)}%</p>
              <p class="mb-2"><b>Realism Score:</b> ${(data.realism * 100).toFixed(1)}%</p>
              <p class="mb-0"><b>Type:</b> ${data.type}</p>
            </div>
            <div class="col-md-3 text-center d-flex flex-column align-items-center justify-content-center">
              <svg width="80" height="80" class="mb-2">
                <circle cx="40" cy="40" r="30" stroke="#ddd" stroke-width="8" fill="none" />
                <circle cx="40" cy="40" r="30" stroke="${circleColor}" stroke-width="8" fill="none"
                  stroke-dasharray="188.4" stroke-dashoffset="0"
                  transform="rotate(-90 40 40)" />
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                      font-size="14" fill="${circleColor}" font-weight="bold">
                  ${data.label}
                </text>
              </svg>
              <small class="text-muted">Result</small>
            </div>
          </div>
        `;
      } catch (err) {
        clearTimeout(timeoutWarning);
        resultBox.className = "alert alert-danger";
        resultBox.innerHTML = "❌ Error: " + err.message;
      } finally {
        // Re-enable button
        detectBtn.disabled = false;
        detectBtn.innerHTML = 'Detect';
      }
    });
  }

  /* ============================
     📄 Plagiarism Checker
  ============================ */
  const plagBtn = document.getElementById("plagBtn");
  if (plagBtn) {
    const plagInput = document.getElementById("plagInput");
    const plagFile = document.getElementById("plagFile");
    const plagResult = document.getElementById("plagResult");

    plagBtn.addEventListener("click", async () => {
      const text = plagInput ? plagInput.value.trim() : "";
      const file = plagFile ? plagFile.files[0] : null;

      plagResult.style.display = "block";
      plagResult.className = "alert";

      if (!text && !file) {
        plagResult.className = "alert alert-danger";
        plagResult.innerHTML =
          "⚠️ Please paste text or upload a document before checking.";
        return;
      }

      // Disable button and show loading
      plagBtn.disabled = true;
      plagBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Checking...';

      plagResult.className = "alert alert-info";
      plagResult.innerHTML = `
        <div class="d-flex align-items-center">
          <div class="spinner-border spinner-border-sm me-3" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <div>
            <strong>Analyzing content...</strong><br>
            <small class="text-muted">Checking for plagiarism across multiple sources (30-60 seconds)</small>
          </div>
        </div>
      `;

      // Add timeout warning after 20 seconds
      const timeoutWarning = setTimeout(() => {
        if (plagBtn.disabled) {
          plagResult.innerHTML = `
            <div class="d-flex align-items-center">
              <div class="spinner-border spinner-border-sm me-3" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <div>
                <strong>Still analyzing...</strong><br>
                <small class="text-muted">Large documents may take longer. Please wait.</small>
              </div>
            </div>
          `;
        }
      }, 20000);

      try {
        let res;
        if (file) {
          const formData = new FormData();
          formData.append("file", file);
          res = await fetch(`${BACKEND_URL}/api/analyze-plag`, { method: "POST", body: formData });
        } else {
          res = await fetch(`${BACKEND_URL}/api/analyze-plag`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
          });
        }

        const data = await res.json();
        
        clearTimeout(timeoutWarning);
        
        if (!res.ok) {
          plagResult.className = "alert alert-danger";
          plagResult.innerHTML = data.error || "Something went wrong.";
          return;
        }

        const summary = data.summary;
        const results = data.results;
        const plagColor = summary.plag_percent > 50 ? "red" : "green";

        let html = `
          <div class="row align-items-center">
            <div class="col-md-3 text-center d-flex justify-content-center">
              <div class="progress-circle" 
                   style="width:100px; height:100px; border-radius:50%; border:8px solid ${plagColor};
                          display:flex; justify-content:center; align-items:center; font-weight:bold;">
                ${Math.round(summary.plag_percent)}%
              </div>
            </div>
            <div class="col-md-9">
              <b>Plagiarism:</b> ${Math.round(summary.plag_percent)}%<br>
              <b>Original:</b> ${Math.round(summary.original_percent)}%
            </div>
          </div>
          <hr><b>Detailed Report:</b>
        `;

        results.forEach(r => {
          const isPlag = r.label.startsWith("PLAGIARISM");
          html += `
            <div style="
              background:${isPlag ? "#ffcccc" : "#ccffcc"};
              border:${isPlag ? "2px solid red" : "1px solid #aaa"};
              padding:8px; margin:6px 0; border-radius:5px;">
              ${r.paragraph}<br>
              <small><i>${r.label}${r.web_source ? ` → <a href="${r.web_source}" target="_blank">Source</a>` : ""}</i></small>
            </div>
          `;
        });

        plagResult.className = "alert alert-light";
        plagResult.innerHTML = html;
      } catch (err) {
        clearTimeout(timeoutWarning);
        plagResult.className = "alert alert-danger";
        plagResult.innerHTML = "❌ Error: " + err.message;
      } finally {
        // Re-enable button
        plagBtn.disabled = false;
        plagBtn.innerHTML = 'Check';
      }
    });
  }
});
