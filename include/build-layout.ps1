$ErrorActionPreference = 'Stop'
$utf8 = [System.Text.UTF8Encoding]::new($false)

foreach ($part in 'header', 'footer') {
    $base = Join-Path $PSScriptRoot $part
    $markup = [System.IO.File]::ReadAllText("$base.html").Trim()
    $template = ConvertTo-Json -InputObject $markup -Compress
    $script = @"
// Generated from $part.html by build-layout.ps1.
(() => {
  const loader = document.currentScript;
  let markup = $template;
"@
    if ($part -eq 'header') {
        $script += @'

  const heading = document.createElement('span');
  heading.textContent = loader.dataset.title || '';
  markup = markup.replace('__PAGE_TITLE__', () => heading.innerHTML);
  let index = 0;
  markup = markup.replace(/class="gnb_1da"/g, (match) => {
    index += 1;
    return index === Number(loader.dataset.active) ? 'class="gnb_1da on"' : match;
  });
'@
    }
    $script += @'

  document.write(markup.replace(/__SITE_ROOT__/g, loader.dataset.root));
})();
'@
    [System.IO.File]::WriteAllText("$base.js", $script + "`n", $utf8)
}
