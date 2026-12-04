const input = document.getElementById('urlInput');
const checkBtn = document.getElementById('checkBtn');
const result = document.getElementById('result');
const checksBox = document.getElementById('checks');

function item(title, status, message) {
  const labels = {good:'PASS', warn:'WARNING', bad:'FAIL'};
  return `<div class="check"><div class="check-top"><span>${title}</span><span class="flag ${status}">${labels[status]}</span></div><p>${message}</p></div>`;
}

function explainTld(tld) {
  const map = {
    com: ['.com', 'Originally intended for commercial websites. Today it is used by many types of websites.'],
    org: ['.org', 'Originally intended for organizations and commonly used by non-profits. It is not proof of an organization’s identity.'],
    in: ['.in', 'India’s country-code top-level domain. It does not mean “internet”.'],
    gov: ['.gov', 'A government domain ending. Official eligibility rules depend on the country and the exact domain.'],
    'gov.in': ['.gov.in', 'Used for eligible Indian government websites. Still check the exact spelling and official source.'],
    net: ['.net', 'Originally intended for network-related services; now used more broadly.'],
    edu: ['.edu', 'Used by eligible educational institutions under the relevant registry rules.']
  };
  return map[tld] || [tld ? '.' + tld : 'Not found', 'This checker does not have a special explanation for this ending. Check the domain owner and official source independently.'];
}

function checkUrl() {
  const raw = input.value.trim();
  result.hidden = false;
  checksBox.innerHTML = '';

  if (!raw) {
    document.getElementById('resultTitle').textContent = 'Please enter a URL';
    document.getElementById('overallBadge').className = 'badge warn';
    document.getElementById('overallBadge').textContent = 'NEEDS INPUT';
    document.getElementById('summary').textContent = 'Type a website address in the box above, then select Check URL.';
    checksBox.innerHTML = item('URL entered', 'warn', 'No address was entered yet.');
    document.getElementById('tldName').textContent = '—';
    document.getElementById('tldMeaning').textContent = 'The domain ending will appear after you enter a URL.';
    return;
  }

  const hasHttps = raw.startsWith('https://');
  const hasHttp = raw.startsWith('http://');
  const schemeCorrect = hasHttps;
  const afterScheme = raw.replace(/^https?:\/\//i, '');
  const hasProtocolMarker = hasHttps || hasHttp;
  const slashPosition = hasProtocolMarker && raw.slice(raw.indexOf(':') + 1, raw.indexOf(':') + 3) === '//';
  const noUnexpectedScheme = !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) || hasProtocolMarker;
  const authority = afterScheme.split(/[/?#]/)[0];
  const hostname = authority.split('@').pop().split(':')[0].toLowerCase();
  const startsWww = hostname.startsWith('www.');
  const wwwExact = startsWww;
  const labels = hostname.split('.');
  const dotCount = (hostname.match(/\./g) || []).length;
  const domainLooksValid = labels.length >= 3 && labels.every(x => x.length > 0) && /^[a-z0-9-]+$/.test(labels[1] || '');
  const tld = labels.length ? labels[labels.length - 1] : '';
  const recognizedEnding = hostname.endsWith('.gov.in') ? 'gov.in' : tld;
  const tldValid = /^[a-z]{2,63}$/i.test(tld);
  const hasDomainAndEnding = labels.length >= 3 && !!labels[labels.length - 2] && !!tld;
  const hasValidChars = !/\s/.test(raw) && !/[<>]/.test(raw);
  const parsed = hasProtocolMarker ? (() => { try { return new URL(raw); } catch(e) { return null; } })() : null;
  const isParseable = !!parsed && !!parsed.hostname;
  const checks = [
    ['HTTPS protocol', schemeCorrect ? 'good' : (hasHttp ? 'warn' : 'bad'), schemeCorrect ? 'Starts with https://. This normally means the connection is encrypted.' : (hasHttp ? 'This link uses http://, not https://. Treat it with caution and look for the official secure address.' : 'Expected the exact prefix https:// at the beginning.')],
    ['Correct // position', slashPosition ? 'good' : 'bad', slashPosition ? 'The two slashes appear immediately after the protocol colon.' : 'Expected :// immediately after https or http. Example: https://'],
    ['Exact www prefix', wwwExact ? 'good' : 'warn', wwwExact ? 'The hostname begins with www. exactly.' : 'This project expects www. (not ww or w). Some legitimate websites do not use www, so this is a project rule, not a universal internet rule.'],
    ['Domain and dots', domainLooksValid && dotCount >= 2 ? 'good' : 'bad', domainLooksValid && dotCount >= 2 ? 'Found the expected pattern: www + domain name + ending.' : 'Expected a format such as www.example.com, with a domain name and ending separated by dots.'],
    ['Domain ending', tldValid && hasDomainAndEnding ? 'good' : 'warn', tldValid && hasDomainAndEnding ? `Found the ending .${tld}.` : 'Could not confidently identify a normal domain ending.'],
    ['URL characters', hasValidChars && isParseable && noUnexpectedScheme ? 'good' : 'bad', hasValidChars && isParseable && noUnexpectedScheme ? 'The address can be read as a URL and contains no obvious spaces or invalid characters.' : 'The address may be incomplete, malformed, or contain unexpected characters.']
  ];
  checksBox.innerHTML = checks.map(c => item(c[0], c[1], c[2])).join('');

  const failCount = checks.filter(c => c[1] === 'bad').length;
  const warnCount = checks.filter(c => c[1] === 'warn').length;
  const badge = document.getElementById('overallBadge');
  if (failCount) {
    badge.className = 'badge bad'; badge.textContent = 'FORMAT ISSUES';
    document.getElementById('resultTitle').textContent = 'Some checks did not pass';
    document.getElementById('summary').textContent = 'This address does not match all the format rules in this student project. Do not rely on this result alone to decide whether a website is safe.';
  } else if (warnCount) {
    badge.className = 'badge warn'; badge.textContent = 'CHECK CAREFULLY';
    document.getElementById('resultTitle').textContent = 'A few things need attention';
    document.getElementById('summary').textContent = 'The URL has warnings. Check the spelling and compare it with the website’s official address.';
  } else {
    badge.className = 'badge good'; badge.textContent = 'FORMAT PASSED';
    document.getElementById('resultTitle').textContent = 'The format looks good';
    document.getElementById('summary').textContent = 'The address passed these basic format checks. This does not confirm that the website or its content is trustworthy.';
  }
  const [tldName, meaning] = explainTld(recognizedEnding);
  document.getElementById('tldName').textContent = tldName;
  document.getElementById('tldMeaning').textContent = meaning;
}

checkBtn.addEventListener('click', checkUrl);
input.addEventListener('keydown', e => { if (e.key === 'Enter') checkUrl(); });
document.querySelectorAll('.example').forEach(btn => btn.addEventListener('click', () => { input.value = btn.dataset.url; checkUrl(); }));
