/**
 * Builds clipboard payloads and copies them in the format Miro recognizes
 * as a grid of sticky notes (mirroring what Apple Numbers puts on the
 * clipboard for a 2-column selection).
 *
 * Exposed as `window.MiroStickyClipboard` (script-tag use) and as CommonJS
 * `module.exports` (bundler/Node use). See CLAUDE.md for usage in other apps.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MiroStickyClipboard = api;
  }
})(typeof window !== "undefined" ? window : undefined, function () {
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /**
   * @param {string[]} lines - one sticky note's text per entry
   * @returns {{text: string, html: string}} clipboard payloads
   */
  function buildClipboardPayload(lines) {
    // Plain text: TSV, each row is "<text>\t" (empty 2nd column), rows joined by \n.
    const text = lines.map(line => line + "\t").join("\n");

    // HTML: a 2-column table; 2nd cell empty (just a <br>), mirroring what
    // Apple Numbers puts on the clipboard for a same-shaped selection.
    const rows = lines.map(line => `
<tr>
<td valign="top" style="border-style: solid; border-width: 1px; border-color: #000000; padding: 4px">
<p style="margin: 0"><font face="Helvetica Neue" size="2" color="#000000">${escapeHtml(line)}</font></p>
</td>
<td valign="top" style="border-style: solid; border-width: 1px; border-color: #000000; padding: 4px">
<p style="margin: 0"><br></p>
</td>
</tr>`).join("");

    const html = `<table cellspacing="0" cellpadding="0" style="border-collapse: collapse">
<tbody>${rows}
</tbody>
</table>`;

    return { text, html };
  }

  /**
   * Writes text/plain and text/html to the clipboard in one atomic copy.
   * Must be called synchronously from within a user-gesture event handler
   * (e.g. a click listener) — the classic `document.execCommand('copy')`
   * technique used here does not work otherwise, and is more reliably
   * granted than the async `navigator.clipboard.write` API for custom
   * multi-format payloads.
   *
   * Safari (unlike Chrome/Firefox) returns false from execCommand('copy')
   * when there is no actual text selection in the document, even though the
   * 'copy' listener below overrides the clipboard data — so a temporary,
   * off-screen, selected textarea is required purely to make Safari treat
   * the command as valid; its content is irrelevant since onCopy overrides it.
   *
   * @param {string} text
   * @param {string} html
   * @returns {boolean} whether the copy succeeded
   */
  function copyPlainAndHtml(text, html) {
    function onCopy(e) {
      e.preventDefault();
      e.clipboardData.setData("text/plain", text);
      e.clipboardData.setData("text/html", html);
    }

    const scratch = document.createElement("textarea");
    scratch.value = " ";
    scratch.style.position = "fixed";
    scratch.style.left = "-9999px";
    scratch.setAttribute("readonly", "");
    document.body.appendChild(scratch);
    scratch.select();
    scratch.setSelectionRange(0, scratch.value.length);

    document.addEventListener("copy", onCopy);
    const ok = document.execCommand("copy");
    document.removeEventListener("copy", onCopy);

    document.body.removeChild(scratch);
    return ok;
  }

  /**
   * Convenience: builds the payload for `lines` and copies it in one call.
   * Must be called synchronously from within a user-gesture event handler.
   *
   * @param {string[]} lines - one sticky note's text per entry
   * @returns {boolean} whether the copy succeeded
   */
  function copyLinesAsStickyNotes(lines) {
    const { text, html } = buildClipboardPayload(lines);
    return copyPlainAndHtml(text, html);
  }

  return { buildClipboardPayload, copyPlainAndHtml, copyLinesAsStickyNotes };
});
