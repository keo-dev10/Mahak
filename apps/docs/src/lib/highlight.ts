function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Server-side syntax highlighting with Shiki (both themes are emitted as CSS variables, so switching
 * the page theme needs no re-render). If Shiki fails for any reason the code is still shown, unhighlighted.
 */
export async function highlight(code: string, lang: string): Promise<string> {
  try {
    const { codeToHtml } = await import('shiki');
    return await codeToHtml(code, {
      lang,
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    });
  } catch {
    return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
  }
}
