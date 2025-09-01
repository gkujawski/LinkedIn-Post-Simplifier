# LinkedIn Post Simplifier

A Greasemonkey/Tampermonkey userscript that transforms LinkedIn's cluttered interface into a clean, distraction-free reading experience focused on post content.

## Features

- **Clean Interface**: Removes LinkedIn's sidebar, ads, navigation, and other distractions
- **Enhanced Author Detection**: Multiple fallback selectors to reliably extract post author names
- **Hashtag Cleanup**: Removes redundant accessibility text that appears before hashtags
- **Debugging Support**: Console logging to help troubleshoot selector issues when LinkedIn updates their structure
- **Responsive Design**: Clean, card-like layout that works on different screen sizes

## Installation

1. Install a userscript manager:
   - **Chrome/Edge**: [Tampermonkey](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
   - **Firefox**: [Greasemonkey](https://addons.mozilla.org/en-US/firefox/addon/greasemonkey/) or [Tampermonkey](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)
   - **Safari**: [Tampermonkey](https://apps.apple.com/us/app/tampermonkey/id1482490089)

2. Click on the userscript manager icon and select "Create a new script"

3. Copy and paste the contents of `linkedin_post_simplifier.js` into the editor

4. Save the script (Ctrl+S or Cmd+S)

## Usage

1. Navigate to any LinkedIn post URL (e.g., `https://www.linkedin.com/posts/...`)
2. The script will automatically activate and transform the page
3. You'll see a clean, simplified view container with:
   - Author name at the top
   - Post content without distractions
   - Properly formatted hashtags (without "hashtag" prefix)

## Troubleshooting

### Author Name Shows "Username not found"

This happens when LinkedIn updates their HTML structure. To debug:

1. Open browser console (F12)
2. Look for debug messages from the script
3. The script will log which selectors it tried and what elements are available
4. You may need to update the `authorSelectors` array with new CSS selectors

### Script Not Working

- Ensure the userscript manager is enabled
- Check that the script is active for LinkedIn domains
- Verify you're on a LinkedIn post URL (not the main feed)
- Check browser console for error messages

## Technical Details

The script works by:

1. **Detecting LinkedIn post pages** using URL pattern matching
2. **Extracting author information** using multiple CSS selector fallbacks
3. **Cleaning post content** by removing accessibility spans and unwanted elements
4. **Replacing the entire page** with a simplified HTML structure
5. **Applying clean CSS styling** for better readability

## Contributing

LinkedIn frequently updates their HTML structure, which can break the author detection selectors. If you encounter issues:

1. Open an issue with details about what's not working
2. Include browser console output if available
3. Feel free to submit pull requests with updated selectors

## License

This project is open source and available under the [MIT License](LICENSE).

## Disclaimer

This script is not affiliated with LinkedIn. It's a browser extension that modifies the display of LinkedIn content for personal use only. Use responsibly and in accordance with LinkedIn's Terms of Service.
