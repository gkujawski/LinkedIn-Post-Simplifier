// ==UserScript==
// @name         LinkedIn Post Simplifier (Improved)
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  Restructures a LinkedIn post page to show only the author, text, and links with improved author detection.
// @author       v0 & copilot & gkujawski
// @match        https://www.linkedin.com/posts/*
// @match        https://www.linkedin.com/feed/update/urn:li:activity:*
// @match        https://www.linkedin.com/feed/update/urn:li:share:*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

;(() => {
  const findAuthorName = (postElement) => {
    // Enhanced author selectors with more current LinkedIn patterns
    const authorSelectors = [
      // Current LinkedIn patterns (2024)
      '.update-components-actor__container .app-aware-link span[aria-hidden="true"]',
      ".update-components-actor__container .app-aware-link span:first-child",
      '.update-components-actor .app-aware-link span[aria-hidden="true"]',
      '.update-components-actor__name span[aria-hidden="true"]',
      ".update-components-actor__name span:first-child",
      '.feed-shared-actor__name span[aria-hidden="true"]',
      ".feed-shared-actor__name span:first-child",
      ".feed-shared-actor__name",
      '[class*="actor__name"] > span:first-child',
      '[class*="actor__name"] span[aria-hidden="true"]',
      // More generic patterns
      '[data-test-id*="actor"] span[aria-hidden="true"]',
      '[class*="actor"] a span[aria-hidden="true"]',
      '[class*="actor"] a span:first-child',
      // Fallback patterns
      ".update-components-actor a span",
      ".feed-shared-actor a span",
      'h3 span[aria-hidden="true"]',
      "h3 span:first-child",
    ]

    let authorElem = null
    let foundSelector = ""

    for (const selector of authorSelectors) {
      authorElem = postElement.querySelector(selector)
      if (authorElem && authorElem.textContent.trim()) {
        foundSelector = selector
        console.log(`LinkedIn Simplifier: Found author using selector: ${selector}`)
        break
      }
    }

    if (!authorElem) {
      // Debug: Log available elements that might contain the author
      console.log("LinkedIn Simplifier: Could not find author. Available elements:")
      const possibleElements = postElement.querySelectorAll('[class*="actor"], [class*="name"], h3, a[href*="/in/"]')
      possibleElements.forEach((elem, index) => {
        console.log(`${index}: ${elem.tagName}.${elem.className} - "${elem.textContent.trim().substring(0, 50)}"`)
      })

      // Try to find any link that looks like a profile link
      const profileLink = postElement.querySelector('a[href*="/in/"]')
      if (profileLink) {
        const linkText = profileLink.textContent.trim()
        if (linkText && linkText.length > 0 && linkText.length < 100) {
          console.log("LinkedIn Simplifier: Found author via profile link")
          return linkText
        }
      }
    }

    return authorElem ? authorElem.textContent.trim() : null
  }

  const cleanPostContent = (html) => {
    // Create a temporary div to manipulate the HTML
    const tempDiv = document.createElement("div")
    tempDiv.innerHTML = html

    // Remove spans that contain only "hashtag" text (accessibility text)
    const hashtagSpans = tempDiv.querySelectorAll("span")
    hashtagSpans.forEach((span) => {
      if (span.textContent.trim().toLowerCase() === "hashtag" && span.getAttribute("aria-hidden") !== "false") {
        span.remove()
      }
    })

    // Also remove any text nodes that are just "hashtag " before hashtag symbols
    const walker = document.createTreeWalker(tempDiv, NodeFilter.SHOW_TEXT, null, false)

    const textNodes = []
    let node
    while ((node = walker.nextNode())) {
      textNodes.push(node)
    }

    textNodes.forEach((textNode) => {
      if (textNode.textContent.includes("hashtag ")) {
        textNode.textContent = textNode.textContent.replace(/hashtag\s+/gi, "")
      }
    })

    return tempDiv.innerHTML
  }

  const restructurePage = (postElement) => {
    const authorName = findAuthorName(postElement) || "Author name not found"

    // Find the post text. We use innerHTML to preserve links.
    const postContentSelectors = [
      ".update-components-text",
      ".feed-shared-text",
      '[class*="update-components-text"]',
      '[data-test-id*="post-text"]',
    ]

    let postContentElem = null
    for (const selector of postContentSelectors) {
      postContentElem = postElement.querySelector(selector)
      if (postContentElem) {
        console.log(`LinkedIn Simplifier: Found post content using selector: ${selector}`)
        break
      }
    }

    const postHTML = postContentElem ? postContentElem.innerHTML : "<p>Post content not found.</p>"

    const cleanedPostHTML = cleanPostContent(postHTML)

    // Create a new, clean container for the content
    const container = document.createElement("div")
    container.innerHTML = `
            <style>
                body { background-color: #f0f2f5; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; display: flex; justify-content: center; align-items: flex-start; min-height: 100vh; }
                .simple-post-container {
                    max-width: 680px;
                    width: 100%;
                    margin: 40px 20px;
                    padding: 35px;
                    background-color: #ffffff;
                    border: 1px solid #dcdcdc;
                    border-radius: 10px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                }
                .simple-post-author {
                    font-size: 22px;
                    font-weight: 600;
                    color: #191919;
                    margin-bottom: 25px;
                }
                .simple-post-content {
                    font-size: 17px;
                    line-height: 1.7;
                    color: #333;
                    white-space: pre-wrap;
                }
                .simple-post-content a {
                    color: #0a66c2;
                    text-decoration: none;
                    font-weight: 500;
                }
                .simple-post-content a:hover {
                    text-decoration: underline;
                }
                .debug-info {
                    margin-top: 20px;
                    padding: 15px;
                    background-color: #f8f9fa;
                    border-radius: 5px;
                    font-size: 12px;
                    color: #666;
                    font-family: monospace;
                }
            </style>
            <div class="simple-post-container">
                <div class="simple-post-author">${authorName}</div>
                <div class="simple-post-content">${cleanedPostHTML}</div>
                <div class="debug-info">Debug: Check browser console for detailed selector information</div>
            </div>
        `

    // Replace the entire page body with our clean container
    document.body.innerHTML = ""
    document.body.appendChild(container)
    document.head.innerHTML = ""
  }

  // LinkedIn is a Single Page App, so content can load dynamically.
  const maxAttempts = 30
  let attempts = 0
  const interval = setInterval(() => {
    const postElement = document.querySelector(
      '[data-test-id="main-feed-activity-card"], ' +
        ".feed-shared-update-v2, " +
        ".update-components-update-v2, " +
        '[class*="feed-shared-update"], ' +
        '[class*="update-components-update"], ' +
        "article[data-id], " +
        ".scaffold-finite-scroll__content > div:first-child",
    )

    if (postElement) {
      // Check if we have some content loaded
      const hasContent = postElement.querySelector('.update-components-text, .feed-shared-text, [class*="text"]')
      if (hasContent) {
        clearInterval(interval)
        console.log("LinkedIn Simplifier: Post element found, restructuring page...")
        restructurePage(postElement)
      }
    }

    attempts++
    if (attempts > maxAttempts) {
      clearInterval(interval)
      console.log("LinkedIn Simplifier: Post element not found after multiple attempts.")
      console.log("Available elements on page:")
      document
        .querySelectorAll('[data-urn], [class*="post"], [class*="update"], [class*="feed"]')
        .forEach((elem, index) => {
          console.log(`${index}: ${elem.tagName}.${elem.className}`)
        })
    }
  }, 400)
})()
