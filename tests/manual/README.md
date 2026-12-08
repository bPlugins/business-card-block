# Manual checks

Two things cannot be verified without a phone and a contacts app: whether a QR
code actually scans, and whether a `.vcf` actually imports. This directory
generates real artefacts for both.

```sh
php tests/manual/generate.php
```

Then open `index.html`, scan the codes with a phone camera, and open the `.vcf`
files in iOS Contacts, Google Contacts and Outlook. The page carries the
checklist.

Everything is produced by the same `includes/Card/` code the plugin runs, so
what you test is what ships. The generated `.vcf` and `index.html` are ignored
by git — regenerate them whenever the card code changes.
