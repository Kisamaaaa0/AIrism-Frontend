const BACKEND_URL = 'http://72.60.211.147';

// Loading messages and tips for different analysis types
const LOADING_MESSAGES = {
  deepfake: [
    "🔍 Analyzing video frames for authenticity...",
    "🧠 Running AI deepfake detection algorithms...",
    "📊 Comparing facial features and expressions...",
    "🎭 Checking for digital manipulation patterns...",
    "⚡ Processing high-resolution frame analysis...",
    "🔬 Examining micro-expressions and artifacts...",
    "🎥 Analyzing temporal consistency across frames..."
  ],
  plagiarism: [
    "📚 Scanning text against academic databases...",
    "🔍 Comparing with millions of online sources...",
    "📊 Analyzing sentence structure patterns...",
    "🌐 Cross-referencing with web content...",
    "📝 Checking academic paper repositories...",
    "🔬 Performing semantic similarity analysis...",
    "📋 Generating detailed plagiarism report..."
  ]
};

const ANALYSIS_STEPS = {
  deepfake: [
    "Downloading and processing media",
    "Extracting video frames",
    "Running facial detection",
    "Analyzing authenticity markers",
    "Generating confidence scores",
    "Preparing final results"
  ],
  plagiarism: [
    "Processing text content",
    "Tokenizing and analyzing structure",
    "Searching online databases",
    "Comparing with sources",
    "Calculating similarity scores",
    "Generating detailed report"
  ]
};

let loadingInterval;
let progressInterval;
let timerInterval;
let currentStep = 0;
let startTime;

// Enhanced loading UI functions
function createLoadingUI(type = 'deepfake') {
  const messages = LOADING_MESSAGES[type];
  const steps = ANALYSIS_STEPS[type];
  
  return `
    <div class="loading-card">
      <div class="text-center mb-3">
        <div class="loading-spinner"></div>
        <span class="pulse" style="font-size: 1.1em; font-weight: 500;">Analysis in Progress</span>
      </div>
      
      <div class="progress-bar-custom">
        <div class="progress-bar-fill" id="progressFill" style="width: 0%"></div>
      </div>
      
      <div class="row mt-3">
        <div class="col-md-6">
          <h6>Current Step:</h6>
          <ul class="loading-steps" id="loadingSteps">
            ${steps.map((step, index) => 
              `<li id="step-${index}" class="${index === 0 ? 'active' : ''}">${step}</li>`
            ).join('')}
          </ul>
        </div>
        <div class="col-md-6">
          <h6>Status:</h6>
          <p id="loadingMessage" class="mb-2">${messages[0]}</p>
          <div class="d-flex justify-content-between align-items-center">
            <small class="text-muted">Elapsed: <span id="elapsedTime" class="timer-display">00:00</span></small>
            <small class="text-muted">Est. Time: <span class="timer-display">30-60s</span></small>
          </div>
        </div>
      </div>
      
      <div class="text-center mt-3">
        <div class="loading-dots">
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>
    </div>
  `;
}

function startLoadingAnimation(type = 'deepfake') {
  const messages = LOADING_MESSAGES[type];
  const steps = ANALYSIS_STEPS[type];
  let messageIndex = 0;
  currentStep = 0;
  startTime = Date.now();
  
  // Update loading message every 3 seconds
  loadingInterval = setInterval(() => {
    const messageElement = document.getElementById('loadingMessage');
    if (messageElement) {
      messageIndex = (messageIndex + 1) % messages.length;
      messageElement.textContent = messages[messageIndex];
    }
  }, 3000);
  
  // Update progress bar and steps every 5 seconds
  progressInterval = setInterval(() => {
    if (currentStep < steps.length - 1) {
      // Mark current step as completed
      const currentStepEl = document.getElementById(`step-${currentStep}`);
      if (currentStepEl) {
        currentStepEl.classList.remove('active');
        currentStepEl.classList.add('completed');
      }
      
      currentStep++;
      
      // Mark next step as active
      const nextStepEl = document.getElementById(`step-${currentStep}`);
      if (nextStepEl) {
        nextStepEl.classList.add('active');
      }
      
      // Update progress bar
      const progressFill = document.getElementById('progressFill');
      if (progressFill) {
        const progress = ((currentStep + 1) / steps.length) * 85; // Max 85% until actual completion
        progressFill.style.width = `${progress}%`;
      }
    }
  }, 5000);
  
  // Update elapsed time every second
  timerInterval = setInterval(() => {
    const elapsedElement = document.getElementById('elapsedTime');
    if (elapsedElement && startTime) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;
      elapsedElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
  }, 1000);
}

function stopLoadingAnimation() {
  if (loadingInterval) clearInterval(loadingInterval);
  if (progressInterval) clearInterval(progressInterval);
  if (timerInterval) clearInterval(timerInterval);
  loadingInterval = null;
  progressInterval = null;
  timerInterval = null;
}

function completeLoading() {
  // Complete all steps and progress bar
  const steps = document.querySelectorAll('.loading-steps li');
  steps.forEach(step => {
    step.classList.remove('active');
    step.classList.add('completed');
  });
  
  const progressFill = document.getElementById('progressFill');
  if (progressFill) {
    progressFill.style.width = '100%';
  }
  
  stopLoadingAnimation();
}

document.addEventListener("DOMContentLoaded", () => {

console.log("Script loaded.");

  /* ============================
     🧠 Deepfake Detector
  ============================ */
  const detectBtn = document.getElementById("detectBtn");
  if (detectBtn) {
    const urlInput = document.getElementById("urlInput");
    const resultBox = document.getElementById("result");
    
    // Helper function to show Facebook URL hint
    function showFacebookHint() {
      const hintBox = document.createElement('div');
      hintBox.id = 'facebook-hint';
      hintBox.className = 'alert alert-info mt-2';
      hintBox.innerHTML = `
        <div class="d-flex align-items-center">
          <span class="me-3">💡</span>
          <div class="flex-grow-1">
            <strong>Facebook URL Detected!</strong><br>
            <small>For best results, use the direct image URL (scontent.fbcdn.net). Click "Detect" for step-by-step instructions.</small>
          </div>
          <button type="button" class="btn-close" onclick="document.getElementById('facebook-hint').remove()"></button>
        </div>
      `;
      
      // Remove existing hint if present
      const existingHint = document.getElementById('facebook-hint');
      if (existingHint) existingHint.remove();
      
      // Insert hint after the input group
      urlInput.parentElement.parentElement.insertBefore(hintBox, urlInput.parentElement.nextSibling);
    }
    
    // Monitor URL input for Facebook URLs
    urlInput.addEventListener('input', function() {
      const url = this.value.trim();
      if (url.includes('facebook.com') && !url.includes('scontent')) {
        showFacebookHint();
      } else {
        const existingHint = document.getElementById('facebook-hint');
        if (existingHint) existingHint.remove();
      }
    });
    
    urlInput.addEventListener('paste', function() {
      // Check pasted content after a short delay
      setTimeout(() => {
        const url = this.value.trim();
        if (url.includes('facebook.com') && !url.includes('scontent')) {
          showFacebookHint();
        }
      }, 100);
    });

    detectBtn.addEventListener("click", async () => {
      const url = urlInput.value.trim();
      resultBox.style.display = "block";
      resultBox.className = "alert";

      if (!url) {
        resultBox.className = "alert alert-danger";
        resultBox.innerHTML = "⚠️ Please paste a URL before clicking Detect.";
        return;
      }

      // Disable button and show loading state
      detectBtn.disabled = true;
      detectBtn.classList.add('btn-loading');
      detectBtn.innerHTML = '<span class="loading-spinner"></span> Analyzing...';
      
      resultBox.className = "alert alert-info";
      resultBox.innerHTML = createLoadingUI('deepfake');
      
      // Start loading animations
      startLoadingAnimation('deepfake');

      try {
        const res = await fetch(`${BACKEND_URL}/api/analyze-url?url=${encodeURIComponent(url)}`);
        const data = await res.json();
        
        // Complete loading animation
        completeLoading();
        
        // Wait a moment to show completion
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (!res.ok) {
          stopLoadingAnimation();
          
          // Handle special instruction responses (like Facebook photo instructions)
          if ((data.error === "facebook_photo_instructions" || data.error.includes("_instructions")) && data.instructions) {
            resultBox.className = "alert alert-info";
            resultBox.innerHTML = `
              <div class="text-center mb-4">
                <h4>📋 ${data.instructions.title}</h4>
                <div class="alert alert-info mb-3">
                  <strong>💡 ${data.instructions.note}</strong>
                </div>
              </div>
              
              <div class="card mb-3">
                <div class="card-header bg-warning text-dark">
                  <strong>🔗 Your Facebook URL:</strong>
                </div>
                <div class="card-body">
                  <div class="url-highlight">
                    <small class="text-break">${data.url}</small>
                  </div>
                  <div class="text-center">
                    <button class="btn btn-sm btn-outline-primary" onclick="window.open('${data.url}', '_blank')">
                      🌐 Open Facebook Link
                    </button>
                  </div>
                </div>
              </div>
              
              <div class="instructions-card">
                <h5 class="mb-3">📝 Step-by-Step Instructions:</h5>
                <ol class="mb-3">
                  ${data.instructions.steps.map((step, index) => `
                    <li class="mb-3 d-flex align-items-start">
                      <span class="step-number">${index + 1}</span>
                      <span>${step}</span>
                    </li>
                  `).join('')}
                </ol>
                
                <div class="alert alert-success">
                  <div class="row align-items-center">
                    <div class="col-md-8">
                      <strong>✅ Target URL Format:</strong><br>
                      <code class="text-success">https://scontent.*.fbcdn.net/...</code>
                    </div>
                    <div class="col-md-4 text-center">
                      <i class="text-success" style="font-size: 2em;">🎯</i>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="text-center mt-4">
                <button class="btn btn-primary btn-lg" onclick="document.getElementById('urlInput').focus(); document.getElementById('urlInput').select();">
                  📎 Ready to Paste Direct URL
                </button>
              </div>
              
              <div class="mt-3 text-center">
                <small class="text-muted">
                  � <strong>Why this works better:</strong> Direct scontent URLs bypass Facebook's restrictions and provide 100% success rate with faster analysis!
                </small>
              </div>
            `;
            return;
          }
          
          // Handle other errors
          resultBox.className = "alert alert-danger";
          resultBox.innerHTML = `
            <div class="text-center">
              <h5>❌ Analysis Failed</h5>
              <p>${data.error || "Something went wrong during analysis."}</p>
              <small class="text-muted">Please try again with a different URL or check your connection.</small>
            </div>
          `;
          return;
        }

        // Choose color and styling based on result
        const label = data.label.toUpperCase();
        let circleColor, alertClass, resultIcon, confidenceLevel;
        
        if (label === "REAL") {
          circleColor = "#28a745"; // Green
          alertClass = "alert alert-success";
          resultIcon = '<span class="text-success">&#10004;</span>'; // ✓ checkmark
          confidenceLevel = "safe";
        } else if (label === "SUSPICIOUS" || label === "LIKELY_FAKE") {
          circleColor = "#ffc107"; // Yellow/Orange
          alertClass = "alert alert-warning";
          resultIcon = '<span class="text-warning">&#9888;</span>'; // ⚠ warning triangle
          confidenceLevel = "suspicious";
        } else if (label === "FAKE" || label === "DEEPFAKE") {
          circleColor = "#dc3545"; // Red
          alertClass = "alert alert-danger";
          resultIcon = '<span class="text-danger">&#10060;</span>'; // ❌ X mark
          confidenceLevel = "dangerous";
        } else {
          // Default for unknown labels
          circleColor = "#6c757d"; // Gray
          alertClass = "alert alert-secondary";
          resultIcon = '<span class="text-muted">&#10067;</span>'; // ❓ question mark
          confidenceLevel = "unknown";
        }
        
        resultBox.className = alertClass;

        // Calculate analysis time
        const analysisTime = Math.floor((Date.now() - startTime) / 1000);
        const timeText = analysisTime > 60 ? 
          `${Math.floor(analysisTime / 60)}m ${analysisTime % 60}s` : 
          `${analysisTime}s`;

        // Create detailed messages based on result type
        let resultMessage, recommendationText, confidenceText;
        
        switch(confidenceLevel) {
          case "safe":
            resultMessage = '<span class="text-success">&#9679;</span> This content appears to be authentic and unmodified.';
            recommendationText = '<span class="text-success">&#10004;</span> Safe to trust this media content.';
            confidenceText = "High confidence in authenticity";
            break;
          case "suspicious":
            resultMessage = '<span class="text-warning">&#9679;</span> This content shows some concerning patterns that require attention.';
            recommendationText = '<span class="text-warning">&#9888;</span> Exercise caution - verify from additional sources before trusting.';
            confidenceText = "Moderate confidence - suspicious elements detected";
            break;
          case "dangerous":
            resultMessage = '<span class="text-danger">&#9679;</span> This content shows strong signs of digital manipulation or deepfake technology.';
            recommendationText = '<span class="text-danger">&#10060;</span> High risk - do not trust this content without verification.';
            confidenceText = "High confidence in manipulation detection";
            break;
          default:
            resultMessage = '<span class="text-muted">&#9679;</span> Analysis completed but results are inconclusive.';
            recommendationText = '<span class="text-muted">&#10067;</span> Unable to determine authenticity - manual review recommended.';
            confidenceText = "Uncertain classification";
        }

        // Display structured output with enhanced UI
        const thumbnailUrl = data.thumbnail ? `${BACKEND_URL}/api/thumbnail/${data.thumbnail}` : '';
        resultBox.innerHTML = `
          <div class="text-center mb-3">
            <h4>${resultIcon} Analysis Complete</h4>
            <small class="text-muted">Completed in ${timeText}</small>
          </div>
          
          <div class="row align-items-center mb-4">
            <div class="col-md-3 text-center">
              ${thumbnailUrl ? `
                <div class="thumbnail-border ${confidenceLevel}">
                  <img src="${thumbnailUrl}" alt="Video Thumbnail" class="img-thumbnail" style="max-width: 100%; height: auto; border-radius: 8px;">
                </div>
              ` : '<div class="text-muted p-3 border rounded">📷<br><small>No thumbnail available</small></div>'}
            </div>
            <div class="col-md-6">
              <div class="mb-3">
                <h6>📊 Analysis Results:</h6>
                <div class="mb-3">
                  <div class="d-flex justify-content-between align-items-center mb-1">
                    <strong><span class="text-primary">&#9881;</span> Deepfake Score:</strong> 
                    <span class="badge result-badge-large ${data.deepfake > 0.7 ? 'bg-danger' : data.deepfake > 0.4 ? 'bg-warning text-dark' : 'bg-success'}">${(data.deepfake * 100).toFixed(1)}%</span>
                  </div>
                  <div class="score-progress">
                    <div class="progress-bar ${data.deepfake > 0.7 ? 'bg-danger' : data.deepfake > 0.4 ? 'bg-warning' : 'bg-success'}" 
                         style="width: ${(data.deepfake * 100).toFixed(1)}%"></div>
                  </div>
                  <small class="text-muted">Higher values indicate more likely manipulation</small>
                </div>
                <div class="mb-3">
                  <div class="d-flex justify-content-between align-items-center mb-1">
                    <strong><span class="text-info">&#128065;</span> Realism Score:</strong> 
                    <span class="badge result-badge-large ${data.realism > 0.6 ? 'bg-success' : data.realism > 0.3 ? 'bg-warning text-dark' : 'bg-danger'}">${(data.realism * 100).toFixed(1)}%</span>
                  </div>
                  <div class="score-progress">
                    <div class="progress-bar ${data.realism > 0.6 ? 'bg-success' : data.realism > 0.3 ? 'bg-warning' : 'bg-danger'}" 
                         style="width: ${(data.realism * 100).toFixed(1)}%"></div>
                  </div>
                  <small class="text-muted">Higher values indicate more realistic appearance</small>
                </div>
                <p class="mb-0"><strong>Media Type:</strong> <span class="badge bg-info">${data.type}</span></p>
              </div>
            </div>
            <div class="col-md-3 text-center d-flex flex-column align-items-center justify-content-center">
              <div class="result-circle-container mb-3">
                <svg width="100" height="100">
                  <circle cx="50" cy="50" r="35" stroke="#e9ecef" stroke-width="6" fill="none" />
                  <circle cx="50" cy="50" r="35" stroke="${circleColor}" stroke-width="6" fill="none"
                    stroke-dasharray="220" stroke-dashoffset="0"
                    transform="rotate(-90 50 50)" stroke-linecap="round" />
                </svg>
                <div class="result-icon-center">
                  <div class="icon">${resultIcon}</div>
                </div>
              </div>
              <div class="text-center">
                <span class="result-label-below" style="color: ${circleColor};">${data.label}</span>
                <div class="result-description">Final Result</div>
              </div>
            </div>
          </div>
          
          <div class="alert ${confidenceLevel === 'safe' ? 'alert-success' : confidenceLevel === 'suspicious' ? 'alert-warning' : confidenceLevel === 'dangerous' ? 'alert-danger' : 'alert-secondary'} mb-3">
            <div class="row align-items-center">
              <div class="col-md-8">
                <strong>Assessment:</strong><br>
                <span>${resultMessage}</span>
              </div>
              <div class="col-md-4 text-center">
                <small class="text-muted d-block">Confidence Level</small>
                <small><strong>${confidenceText}</strong></small>
              </div>
            </div>
          </div>
          
          <div class="text-center">
            <div class="alert alert-light border mb-2">
              <strong><span class="text-primary">&#127919;</span> Recommendation:</strong><br>
              ${recommendationText}
            </div>
            <small class="text-muted">
              Analysis based on AI detection algorithms • Results may require human verification for critical decisions
            </small>
          </div>
        `;
      } catch (err) {
        stopLoadingAnimation();
        resultBox.className = "alert alert-danger";
        resultBox.innerHTML = `
          <div class="text-center">
            <h5>❌ Connection Error</h5>
            <p>Failed to connect to analysis server.</p>
            <p><strong>Error:</strong> ${err.message}</p>
            <small class="text-muted">Please check your internet connection and try again.</small>
          </div>
        `;
      } finally {
        // Re-enable button
        detectBtn.disabled = false;
        detectBtn.classList.remove('btn-loading');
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
    const plagResult = document.getElementById("plagResult"); // fallback inline container
    const plagModalEl = document.getElementById('plagModal');
    const plagModalBody = document.getElementById('plagModalBody');
    let plagModalInstance = null;
    if (plagModalEl && typeof bootstrap !== 'undefined') {
      plagModalInstance = bootstrap.Modal.getOrCreateInstance(plagModalEl);
    }

    plagBtn.addEventListener("click", async () => {
      const text = plagInput ? plagInput.value.trim() : "";
      const file = plagFile ? plagFile.files[0] : null;

      // Decide target container (modal body if modal available)
      let targetContainer = plagResult;
      let usingModal = false;
      if (plagModalBody && plagModalInstance) {
        usingModal = true;
        plagModalBody.innerHTML = '';
        targetContainer = plagModalBody;
        plagModalInstance.show();
      } else {
        plagResult.style.display = "block";
        plagResult.className = "alert";
      }

      if (!text && !file) {
        if (usingModal) {
          plagModalBody.innerHTML = `<div class="alert alert-danger">⚠️ Please paste text or upload a document before checking.</div>`;
        } else {
          plagResult.className = "alert alert-danger";
          plagResult.innerHTML =
            "⚠️ Please paste text or upload a document before checking.";
        }
        return;
      }

      // Disable button and show loading state
      plagBtn.disabled = true;
      plagBtn.classList.add('btn-loading');
      plagBtn.innerHTML = '<span class="loading-spinner"></span> Checking...';
      
      if (usingModal) {
        plagModalBody.innerHTML = createLoadingUI('plagiarism');
      } else {
        plagResult.className = "alert alert-info";
        plagResult.innerHTML = createLoadingUI('plagiarism');
      }
      
      // Start loading animations
      startLoadingAnimation('plagiarism');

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
        
        // Complete loading animation
        completeLoading();
        
        // Wait a moment to show completion
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (!res.ok) {
          stopLoadingAnimation();
          const errHTML = `
              <div class="text-center">
                <h5>❌ Analysis Failed</h5>
                <p>${data.error || "Something went wrong during plagiarism check."}</p>
                <small class="text-muted">Please try again or check your content.</small>
              </div>`;
          if (usingModal) {
            plagModalBody.innerHTML = errHTML;
          } else {
            plagResult.className = "alert alert-danger";
            plagResult.innerHTML = errHTML;
          }
          return;
        }

        // Normalize API response structure (support both {summary, results} and {summary, paragraphs})
        const summary = data && data.summary ? data.summary : {
          total: 0,
            plagiarized: 0,
            exact: 0,
            paraphrase: 0,
            original: 0,
            plag_percent: 0,
            exact_percent: 0,
            paraphrase_percent: 0,
            original_percent: 0
        };
        // Some backends may return `results` or `paragraphs`.
        let results = Array.isArray(data.results) ? data.results : Array.isArray(data.paragraphs) ? data.paragraphs : [];
        // If paragraphs use a different shape, map them to expected structure
        results = results.map(r => {
          // Accept either {text, label, source} or {paragraph, label, web_source}
          const paragraphText = r.paragraph || r.text || '';
          const source = r.web_source || r.source || null;
          return {
            paragraph: paragraphText,
            label: r.label || (r.is_plagiarized ? 'PLAGIARISM' : 'ORIGINAL'),
            web_source: source
          };
        });
        const plagColor = summary.plag_percent > 50 ? "red" : "green";
        const plagLevel = summary.plag_percent > 70 ? "High" : summary.plag_percent > 30 ? "Medium" : "Low";
        
        // Calculate analysis time
        const analysisTime = Math.floor((Date.now() - startTime) / 1000);
        const timeText = analysisTime > 60 ? 
          `${Math.floor(analysisTime / 60)}m ${analysisTime % 60}s` : 
          `${analysisTime}s`;

        let html = `
          <div class="text-center mb-3">
            <h4>✅ Plagiarism Check Complete</h4>
            <small class="text-muted">Analysis completed in ${timeText}</small>
          </div>
          <div class="row align-items-center mb-4">
            <div class="col-md-4 text-center d-flex justify-content-center">
              <div class="progress-circle" 
                   style="width:120px; height:120px; border-radius:50%; border:8px solid ${plagColor};
                          display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold;">
                <span style="font-size: 1.5em; color: ${plagColor};">${Math.round(summary.plag_percent)}%</span>
                <small style="color: ${plagColor}; font-size: 0.8em;">${plagLevel} Risk</small>
              </div>
            </div>
            <div class="col-md-8">
              <h5>Summary Results:</h5>
              <div class="row">
                <div class="col-6">
                  <p class="mb-2"><strong>Plagiarism:</strong> 
                    <span class="badge ${summary.plag_percent > 50 ? 'bg-danger' : summary.plag_percent > 30 ? 'bg-warning' : 'bg-success'}">${Math.round(summary.plag_percent)}%</span>
                  </p>
                  <p class="mb-2"><strong>Original Content:</strong> 
                    <span class="badge bg-success">${Math.round(summary.original_percent)}%</span>
                  </p>
                </div>
                <div class="col-6">
                  <p class="mb-2"><strong>Sources Found:</strong> 
                    <span class="badge bg-info">${results.length ? results.filter(r => r.web_source).length : 0}</span>
                  </p>
                  <p class="mb-2"><strong>Risk Level:</strong> 
                    <span class="badge ${plagLevel === 'High' ? 'bg-danger' : plagLevel === 'Medium' ? 'bg-warning' : 'bg-success'}">${plagLevel}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
          <hr>
          <h5>📋 Detailed Analysis Report:</h5>
          <div class="mt-3">
        `;

        if (!results.length) {
          html += `
            <div class="alert alert-secondary">
              <strong>No detailed paragraph results returned.</strong><br>
              The server responded without paragraph-level data. Summary metrics are shown above.
            </div>`;
        } else {
          const plagOnly = results.filter(r => (r.label || '').toUpperCase().startsWith('PLAG'));
          if (!plagOnly.length) {
            html += `
              <div class="alert alert-success">
                <strong>No plagiarized sections detected.</strong><br>
                All analyzed paragraphs appear original.
              </div>`;
          } else {
            plagOnly.forEach((r, index) => {
              html += `
                <div style="
                  background:#fff5f5;
                  border:2px solid #e53e3e;
                  border-left: 4px solid #e53e3e;
                  padding:15px; margin:10px 0; border-radius:8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <span class="badge bg-danger mb-2">🚨 Plagiarized</span>
                    <small class="text-muted">#${index + 1}</small>
                  </div>
                  <p class="mb-2">${r.paragraph || ''}</p>
                  <small><i><strong>Classification:</strong> ${r.label}${r.web_source ? ` | <a href="${r.web_source}" target="_blank" class="text-decoration-none">📎 View Source</a>` : ""}</i></small>
                </div>
              `;
            });
          }
        }

        html += `
          </div>
          <div class="text-center mt-4">
            <small class="text-muted">
              ${summary.plag_percent > 50 ? 
                '🔴 High plagiarism detected. Consider revising your content.' : 
                summary.plag_percent > 30 ? 
                '🟡 Some similarity found. Review flagged sections.' :
                '🟢 Content appears to be mostly original.'}
            </small>
          </div>
        `;

        if (usingModal) {
          plagModalBody.innerHTML = html;
        } else {
          plagResult.className = "alert alert-light";
          plagResult.innerHTML = html;
        }
      } catch (err) {
        stopLoadingAnimation();
        const errHTML = `
            <div class="text-center">
              <h5>❌ Connection Error</h5>
              <p>Failed to connect to plagiarism checking server.</p>
              <p><strong>Error:</strong> ${err.message}</p>
              <small class="text-muted">Please check your internet connection and try again.</small>
            </div>`;
        if (usingModal) {
          plagModalBody.innerHTML = errHTML;
        } else {
          plagResult.className = "alert alert-danger";
          plagResult.innerHTML = errHTML;
        }
      } finally {
        // Re-enable button
        plagBtn.disabled = false;
        plagBtn.classList.remove('btn-loading');
        plagBtn.innerHTML = 'Check Plagiarism';
      }
    });
  }
});